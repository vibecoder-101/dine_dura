import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { generateId, withDbTransaction } from '@/lib/store';

const updateOrderSchema = z.object({
  status: z
    .enum([
      'Pending Payment',
      'Paid / Confirmed',
      'Picking',
      'Packed',
      'Dispatched',
      'Delivered',
      'On Hold',
      'Cancelled',
      'Refunded',
    ])
    .optional(),
  trackingRef: z.string().optional(),
  togglePick: z
    .object({
      orderItemId: z.string(),
      componentSku: z.string(),
    })
    .optional(),
  note: z.string().optional(),
  actorRole: z
    .enum(['Super Admin', 'Catalogue Manager', 'Operations Manager', 'Customer Support'])
    .optional()
    .default('Operations Manager'),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const body = await req.json();
    const parsed = updateOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid order update payload' }, { status: 400 });
    }

    if (
      parsed.data.actorRole === 'Customer Support' &&
      (parsed.data.status === 'Refunded' || parsed.data.status === 'Cancelled')
    ) {
      return NextResponse.json(
        { error: 'Permission denied: Customer Support cannot issue refunds or cancellations.' },
        { status: 403 }
      );
    }

    const result = await withDbTransaction((db) => {
      const order = db.orders.find((o) => o.id === id || o.orderNumber === id);
      if (!order) return { ok: false as const, status: 404, error: 'Order not found' };

      const now = new Date().toISOString();
      if (parsed.data.togglePick) {
        const line = order.items.find((l) => l.id === parsed.data.togglePick?.orderItemId);
        const comp = line?.components.find((c) => c.sku === parsed.data.togglePick?.componentSku);
        if (comp) {
          comp.picked = !comp.picked;
        }
      }
      if (typeof parsed.data.trackingRef === 'string') {
        order.trackingRef = parsed.data.trackingRef;
      }
      if (parsed.data.status && parsed.data.status !== order.status) {
        order.status = parsed.data.status;
        order.statusHistory.push({
          status: parsed.data.status,
          timestamp: now,
          note: parsed.data.note || `Updated to ${parsed.data.status}`,
          actor: parsed.data.actorRole,
        });
        db.auditLogs.unshift({
          id: generateId('aud'),
          timestamp: now,
          actor: parsed.data.actorRole,
          role: parsed.data.actorRole,
          action: 'ORDER_STATUS',
          entityType: 'order',
          entityId: order.orderNumber,
          summary: `Order ${order.orderNumber} moved to "${parsed.data.status}".`,
        });
      }
      order.updatedAt = now;
      return { ok: true as const, order };
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ order: result.order });
  } catch {
    return NextResponse.json({ error: 'Malformed JSON' }, { status: 400 });
  }
}
