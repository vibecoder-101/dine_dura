import { currentCustomer } from '@/lib/customer';
import { createHash, randomUUID } from 'node:crypto';
import { settleStock } from '@/lib/stock';
import { guard } from '@/lib/admin-access';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { evaluateCart, cartItemSchema } from '@/lib/checkout-eval';
import {
  generateId,
  listRows,
  withDbTransaction,
  writeError,
} from '@/lib/store';
import { Order } from '@/lib/types';

const createOrderSchema = z.object({
  items: z.array(cartItemSchema).min(1).max(100),
  customer: z.object({
    name: z.string().trim().min(2).max(120),
    phone: z.string().regex(/^\d{10}$/, 'Enter a 10-digit mobile number'),
    email: z.string().email().optional().or(z.literal('')),
  }),
  delivery: z.object({
    address: z.string().trim().min(5).max(500),
    landmark: z.string().max(150).optional(),
    city: z.string().trim().min(2).max(120),
    state: z.string().trim().min(2).max(120),
    pincode: z.string().regex(/^\d{6}$/),
  }),
  paymentMethod: z.enum(['upi', 'card', 'netbanking', 'cod']),
  couponCode: z.string().max(150).optional(),
  expectedTotal: z.number().optional(),
});

export async function GET(req: Request) {
  const denied = await guard(req);
  if (denied) return denied;
  return NextResponse.json(
    { orders: await listRows('orders') },
    { headers: { 'Cache-Control': 'private, no-store' } },
  );
}

export async function POST(req: NextRequest) {
  try {
    const token = z.uuidv4().safeParse(req.headers.get('idempotency-key'));
    if (!token.success)
      return NextResponse.json(
        { error: 'A checkout attempt ID is required. Refresh checkout.' },
        { status: 400 },
      );
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Please complete all required fields correctly.',
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const simulated = parsed.data.paymentMethod !== 'cod';
    if (simulated && process.env.NODE_ENV !== 'development')
      return NextResponse.json(
        { error: 'Online payment is unavailable.' },
        { status: 409 },
      );
    const customer = await currentCustomer();
    const key = createHash('sha256').update(token.data).digest('hex');
    const fingerprint = createHash('sha256')
      .update(JSON.stringify([customer?.id, parsed.data]))
      .digest('hex');
    const txResult = await withDbTransaction(
      { kind: 'checkout', key, fingerprint, items: parsed.data.items },
      (db, { serial, replay }) => {
        if (replay) {
          if (replay.fingerprint !== fingerprint)
            return {
              ok: false as const,
              status: 409,
              error: 'These details differ from the original checkout attempt.',
            };
          return { ok: true as const, order: replay.order, replayed: true };
        }
        const evalResult = evaluateCart(
          db,
          parsed.data.items,
          parsed.data.delivery.pincode,
          parsed.data.couponCode,
        );

        if (!evalResult.valid) {
          return {
            ok: false as const,
            status: 400,
            error: evalResult.errors.join(' '),
          };
        }

        // Reject client-tampered total explicitly per Blueprint Rule 7 & Acceptance Test #4
        if (
          typeof parsed.data.expectedTotal === 'number' &&
          parsed.data.expectedTotal !== evalResult.pricing.totalAmount
        ) {
          return {
            ok: false as const,
            status: 400,
            error: `Price mismatch detected. Browser submitted ₹${parsed.data.expectedTotal}, authoritative server total is ₹${evalResult.pricing.totalAmount}.`,
          };
        }

        if (
          parsed.data.paymentMethod === 'cod' &&
          !evalResult.delivery.zone?.codAvailable
        ) {
          return {
            ok: false as const,
            status: 400,
            error: 'Cash on Delivery is unavailable for this pincode.',
          };
        }

        const now = new Date().toISOString();
        const orderSeq = serial;
        const orderId = 'ord-' + randomUUID();
        const orderNumber = `DD-${new Date().getFullYear()}-${orderSeq}`;

        // Atomically reserve required SKU stock (including mandatory dustbin liners)
        for (const [prodId, qty] of evalResult.skuDemand.entries()) {
          const prod = db.products.find((p) => p.id === prodId);
          if (prod) {
            prod.reservedStock += qty;
            db.inventoryLedger.unshift({
              id: generateId('led'),
              productVariantId: prod.id,
              sku: prod.sku,
              movementType: 'reservation',
              quantityDelta: -qty,
              reference: orderNumber,
              reason: 'Atomic stock reservation at order creation',
              actor: 'System',
              createdAt: now,
            });
          }
        }

        const order: Order = {
          id: orderId,
          customerId: customer?.id,
          orderNumber,
          createdAt: now,
          updatedAt: now,
          status: simulated ? 'Paid / Confirmed' : 'Confirmed',
          paymentStatus: simulated ? 'paid' : 'pending',
          simulated,
          paymentReference: simulated ? 'DEMO-' + orderNumber : undefined,
          paymentMethod: parsed.data.paymentMethod,
          processedWebhookIds: [],
          customer: {
            name: parsed.data.customer.name.trim(),
            phone: parsed.data.customer.phone.trim(),
            email: parsed.data.customer.email || undefined,
          },
          delivery: {
            address: parsed.data.delivery.address.trim(),
            landmark: parsed.data.delivery.landmark?.trim(),
            city: parsed.data.delivery.city.trim(),
            state: parsed.data.delivery.state.trim(),
            pincode: parsed.data.delivery.pincode.trim(),
            zoneLabel: `${evalResult.delivery.zone?.city || 'India'} Zone`,
            estimatedDays:
              evalResult.delivery.zone?.estimatedDays || '3–5 business days',
          },
          subtotal: evalResult.pricing.subtotal,
          discountAmount: evalResult.pricing.discountAmount,
          couponCode: evalResult.pricing.couponCode,
          gstAmount: evalResult.pricing.gstAmount,
          shippingFee: evalResult.pricing.shippingFee,
          totalAmount: evalResult.pricing.totalAmount,
          items: evalResult.resolvedLines.map((line) => ({
            id: generateId('oi'),
            lineType: line.lineType,
            packageTemplateId: line.packageTemplateId,
            packageVariantId: line.packageVariantId,
            productVariantId: line.productVariantId,
            sku: line.sku,
            nameSnapshot: line.name,
            variantLabelSnapshot: line.variantLabel,
            servesCountSnapshot: line.servesCount,
            quantity: line.quantity,
            unitPriceSnapshot: line.unitPrice,
            lineTotalSnapshot: line.lineTotal,
            components: line.components.map((c) => ({
              sku: c.sku,
              nameSnapshot: c.nameSnapshot,
              materialSnapshot: c.materialSnapshot,
              sizeSnapshot: c.sizeSnapshot,
              quantitySnapshot: c.quantitySnapshot,
              isLiner: c.isLiner,
              picked: false,
            })),
          })),
          statusHistory: [
            {
              status: simulated ? 'Paid / Confirmed' : 'Confirmed',
              timestamp: now,
              note: simulated
                ? 'Test payment only. No funds transferred.'
                : 'Cash due on delivery.',
              actor: 'System',
            },
          ],
        };
        if (simulated) settleStock(db, order, 'sale');
        db.orders.unshift(order);
        db.auditLogs.unshift({
          id: generateId('aud'),
          timestamp: now,
          actor: 'System',
          role: 'System',
          action: 'ORDER_CREATED',
          entityType: 'order',
          entityId: order.orderNumber,
          summary: `Order ${order.orderNumber} created for ₹${order.totalAmount} (${order.items.length} line(s)).`,
        });

        return { ok: true as const, order, replayed: false };
      },
    );

    if (!txResult.ok) {
      return NextResponse.json(
        { error: txResult.error },
        { status: txResult.status },
      );
    }

    const { id, orderNumber } = txResult.order;
    const response = NextResponse.json(
      { order: { orderNumber } },
      {
        status: txResult.replayed ? 200 : 201,
        headers: { 'Cache-Control': 'no-store' },
      },
    );
    if (!customer)
      response.cookies.set('dd_' + orderNumber, id, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 86400,
      });
    return response;
  } catch (error) {
    return writeError(error);
  }
}
