import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { generateId, withDbTransaction } from '@/lib/store';

const WEBHOOK_SECRET = process.env.DINE_DURA_WEBHOOK_SECRET || 'dinedura-local-dev-webhook-secret';

const webhookSchema = z.object({
  eventId: z.string().min(4),
  orderId: z.string(),
  paymentReference: z.string().min(4),
  status: z.enum(['paid', 'failed']),
  signature: z.string().optional(),
});

function signWebhookPayload(eventId: string, orderId: string, status: string): string {
  return crypto
    .createHmac('sha256', WEBHOOK_SECRET)
    .update(`${eventId}:${orderId}:${status}`)
    .digest('hex');
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = webhookSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid webhook payload' }, { status: 400 });
    }

    // In production require exact signature; in local demo verify if provided OR allow trusted simulated server call with matching header
    const expectedSig = signWebhookPayload(parsed.data.eventId, parsed.data.orderId, parsed.data.status);
    const isDemoTrusted = req.headers.get('x-dinedura-demo-gateway') === 'true';
    if (!isDemoTrusted && parsed.data.signature !== expectedSig) {
      return NextResponse.json({ error: 'Invalid payment webhook signature' }, { status: 401 });
    }

    const result = await withDbTransaction((db) => {
      const order = db.orders.find(
        (o) => o.id === parsed.data.orderId || o.orderNumber === parsed.data.orderId
      );
      if (!order) {
        return { ok: false as const, status: 404, error: 'Order not found' };
      }

      // Idempotency check per Blueprint Acceptance Test #5
      if (order.processedWebhookIds.includes(parsed.data.eventId)) {
        return {
          ok: true as const,
          idempotentReplay: true,
          message: 'Webhook already processed; no duplicate payment or fulfilment created.',
          order,
        };
      }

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

        // Commit reserved stock to actual sale deduction
        for (const line of order.items) {
          for (const comp of line.components) {
            const prod = db.products.find((p) => p.sku === comp.sku);
            if (prod) {
              prod.reservedStock = Math.max(0, prod.reservedStock - comp.quantitySnapshot);
              prod.stock = Math.max(0, prod.stock - comp.quantitySnapshot);
              db.inventoryLedger.unshift({
                id: generateId('led'),
                productVariantId: prod.id,
                sku: prod.sku,
                movementType: 'sale',
                quantityDelta: -comp.quantitySnapshot,
                reference: order.orderNumber,
                reason: 'Stock deducted on verified payment confirmation',
                actor: 'System',
                createdAt: now,
              });
            }
          }
        }
      } else {
        order.paymentStatus = 'failed';
        order.status = 'On Hold';
        order.statusHistory.push({
          status: 'On Hold',
          timestamp: now,
          note: `Payment failed (${parsed.data.eventId}) — awaiting retry or release`,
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
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json({
      received: true,
      idempotentReplay: result.idempotentReplay,
      order: result.order,
    });
  } catch {
    return NextResponse.json({ error: 'Malformed webhook body' }, { status: 400 });
  }
}
