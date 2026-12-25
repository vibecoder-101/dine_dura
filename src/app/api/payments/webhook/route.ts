import { settleStock } from '@/lib/stock';
import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { generateId, withDbTransaction, writeError } from '@/lib/store';

const WEBHOOK_SECRET = process.env.DINE_DURA_WEBHOOK_SECRET;

const webhookSchema = z.object({
  eventId: z.string().trim().min(4).max(150),
  orderId: z.string().max(100),
  paymentReference: z.string().trim().min(4).max(150),
  status: z.enum(['paid', 'failed']),
  amount: z.number().positive(),
  currency: z.literal('INR'),
});

function signWebhookPayload(raw: string, secret: string) {
  return crypto.createHmac('sha256', secret).update(raw).digest('hex');
}

export async function POST(req: NextRequest) {
  try {
    if (process.env.NODE_ENV !== 'development' || !WEBHOOK_SECRET)
      return NextResponse.json({ error: 'Gateway disabled' }, { status: 503 });
    const raw = await req.text();
    const sig = req.headers.get('x-dinedura-signature') || '';
    const expected = signWebhookPayload(raw, WEBHOOK_SECRET);
    if (
      !/^[0-9a-f]{64}$/.test(sig) ||
      !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
    )
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    const body = JSON.parse(raw);
    const parsed = webhookSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid webhook payload' },
        { status: 400 },
      );
    }

    const fingerprint = crypto
      .createHash('sha256')
      .update(JSON.stringify(parsed.data))
      .digest('hex');
    const result = await withDbTransaction(
      { kind: 'webhook', ...parsed.data, fingerprint },
      (db, { replay }) => {
        if (replay)
          return replay.fingerprint === fingerprint
            ? { ok: true as const, idempotentReplay: true }
            : {
                ok: false as const,
                status: 409,
                error: 'Event conflicts with an earlier delivery.',
              };
        const order = db.orders.find(
          (o) =>
            o.id === parsed.data.orderId ||
            o.orderNumber === parsed.data.orderId,
        );
        if (!order) {
          return { ok: false as const, status: 404, error: 'Order not found' };
        }

        // A legacy event has no fingerprint to compare. Never re-apply it.
        if (order.processedWebhookIds.includes(parsed.data.eventId))
          return {
            ok: false as const,
            status: 409,
            error: 'Legacy payment event already recorded.',
          };
        if (
          order.paymentMethod === 'cod' ||
          order.paymentStatus !== 'pending' ||
          order.status !== 'Pending Payment' ||
          parsed.data.amount !== order.totalAmount
        )
          return { ok: false as const, status: 409, error: 'Payment mismatch' };
        order.simulated = true;
        const now = new Date().toISOString();
        order.processedWebhookIds.push(parsed.data.eventId);
        order.updatedAt = now;

        if (parsed.data.status === 'paid') {
          order.paymentStatus = 'paid';
          order.paymentReference = parsed.data.paymentReference;
          order.status = 'Paid / Confirmed';
          order.statusHistory.push({
            status: 'Paid / Confirmed',
            timestamp: now,
            note: `Verified payment webhook (${parsed.data.eventId}) — ref ${parsed.data.paymentReference}`,
            actor: 'Payment Gateway',
          });

          settleStock(db, order, 'sale');
        } else {
          order.paymentStatus = 'failed';
          settleStock(db, order, 'release');
          order.status = 'Cancelled';
          order.statusHistory.push({
            status: 'Cancelled',
            timestamp: now,
            note: `Payment failed (${parsed.data.eventId}) — reservation released`,
            actor: 'Payment Gateway',
          });
        }

        db.auditLogs.unshift({
          id: generateId('aud'),
          timestamp: now,
          actor: 'Payment Gateway',
          role: 'System',
          action: `WEBHOOK_${parsed.data.status.toUpperCase()}`,
          entityType: 'order',
          entityId: order.orderNumber,
          summary: `Processed webhook ${parsed.data.eventId} for ${order.orderNumber}.`,
        });

        return { ok: true as const, idempotentReplay: false, order };
      },
    );

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status },
      );
    }

    return NextResponse.json({
      received: true,
      idempotentReplay: result.idempotentReplay,
    });
  } catch (error) {
    return writeError(error);
  }
}
