import { writeError } from '@/lib/store';
import { z } from 'zod';
import { guard } from '@/lib/admin-access';
import { withDbTransaction, generateId } from '@/lib/store';
import { nextStep, canCancel, collectible } from '@/lib/fulfilment';
import { settleStock } from '@/lib/stock';

const version = { updatedAt: z.string() };
const schema = z.discriminatedUnion('action', [
  z.object({
    ...version,
    action: z.literal('pick'),
    line: z.string(),
    sku: z.string(),
    picked: z.boolean(),
  }),
  z.object({
    ...version,
    action: z.literal('advance'),
    tracking: z.string().trim().max(100).optional(),
  }),
  z.object({
    ...version,
    action: z.literal('cancel'),
    reason: z.string().trim().min(3).max(180),
  }),
  z.object({
    ...version,
    action: z.literal('collect'),
    receipt: z.string().trim().min(3).max(80),
    amount: z.number().positive(),
  }),
]);
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await guard(req);
  if (denied) return denied;
  const { id } = await params;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return Response.json(
      { error: 'Check your order update and try again.' },
      { status: 400 },
    );
  const input = parsed.data;
  try {
    const result = await withDbTransaction(
      {
        kind: 'order',
        id,
        stock: input.action === 'advance' || input.action === 'cancel',
      },
      (db) => {
        const order = db.orders.find((o) => o.id === id);
        if (!order || order.updatedAt !== input.updatedAt)
          return {
            ok: false,
            error: 'Order changed. Refresh before continuing.',
          };
        const now = new Date(
          Math.max(Date.now(), Date.parse(order.updatedAt) + 1),
        ).toISOString();
        let note = '';
        switch (input.action) {
          case 'pick': {
            const component = order.items
              .find((l) => l.id === input.line)
              ?.components.find((c) => c.sku === input.sku);
            if (!component || order.status !== 'Picking')
              return {
                ok: false,
                error: 'Start picking before checking items.',
              };
            component.picked = input.picked;
            note = (input.picked ? 'Picked ' : 'Unchecked ') + input.sku;
            break;
          }
          case 'advance': {
            const next = nextStep(order);
            if (!next) return { ok: false, error: 'Order cannot advance.' };
            if (
              next === 'Packed' &&
              order.items.some((l) => l.components.some((c) => !c.picked))
            )
              return {
                ok: false,
                error: 'Pick all components before packing.',
              };
            if (next === 'Dispatched') {
              if (!input.tracking)
                return { ok: false, error: 'Tracking reference required.' };
              order.trackingRef = input.tracking;
              if (
                order.paymentMethod === 'cod' &&
                order.paymentStatus === 'pending'
              )
                settleStock(db, order, 'sale');
            }
            order.status = next;
            note = 'Moved to ' + next;
            break;
          }
          case 'cancel':
            if (!canCancel(order))
              return {
                ok: false,
                error: 'Only undispatched, unpaid COD orders can be cancelled.',
              };
            settleStock(db, order, 'release');
            order.status = 'Cancelled';
            note = input.reason;
            break;
          case 'collect':
            if (!collectible(order) || input.amount !== order.totalAmount)
              return {
                ok: false,
                error: 'Check the delivery status and exact amount.',
              };
            order.paymentReference = input.receipt;
            order.paymentStatus = 'paid';
            note = 'Cash received against ' + input.receipt;
            break;
        }
        order.updatedAt = now;
        if (input.action !== 'pick')
          order.statusHistory.push({
            status: order.status,
            timestamp: now,
            actor: 'Owner',
            note,
          });
        db.auditLogs.unshift({
          id: generateId('aud'),
          timestamp: now,
          actor: 'Owner',
          role: 'Super Admin',
          action: 'ORDER_' + input.action.toUpperCase(),
          entityType: 'order',
          entityId: order.orderNumber,
          summary: note,
        });
        return { ok: true };
      },
    );
    return Response.json(result, { status: result.ok ? 200 : 409 });
  } catch (error) {
    return writeError(error);
  }
}
