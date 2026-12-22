import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { evaluateCart, cartItemSchema } from '@/lib/checkout-eval';
import { generateId, readDb, withDbTransaction } from '@/lib/store';
import { Order } from '@/lib/types';

const createOrderSchema = z.object({
  items: z.array(cartItemSchema).min(1),
  customer: z.object({
    name: z.string().min(2),
    phone: z.string().regex(/^\d{10}$/, 'Enter a 10-digit mobile number'),
    email: z.string().email().optional().or(z.literal('')),
  }),
  delivery: z.object({
    address: z.string().min(5),
    landmark: z.string().optional(),
    city: z.string().min(2),
    state: z.string().min(2),
    pincode: z.string().regex(/^\d{6}$/),
  }),
  paymentMethod: z.enum(['upi', 'card', 'netbanking', 'cod']),
  couponCode: z.string().optional(),
  expectedTotal: z.number().optional(),
});

export async function GET() {
  const db = readDb();
  return NextResponse.json({
    orders: db.orders.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please complete all required fields correctly.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const txResult = await withDbTransaction((db) => {
      const evalResult = evaluateCart(
        db,
        parsed.data.items,
        parsed.data.delivery.pincode,
        parsed.data.couponCode
      );

      if (!evalResult.valid) {
        return { ok: false as const, status: 400, error: evalResult.errors.join(' ') };
      }

      // Reject client-tampered total explicitly per Blueprint Rule 7 & Acceptance Test #4
      if (
        typeof parsed.data.expectedTotal === 'number' &&
        Math.round(parsed.data.expectedTotal) !== Math.round(evalResult.pricing.totalAmount)
      ) {
        return {
          ok: false as const,
          status: 400,
          error: `Price mismatch detected. Browser submitted ₹${parsed.data.expectedTotal}, authoritative server total is ₹${evalResult.pricing.totalAmount}.`,
        };
      }

      if (parsed.data.paymentMethod === 'cod' && !evalResult.delivery.zone?.codAvailable) {
        return {
          ok: false as const,
          status: 400,
          error: 'Cash on Delivery is unavailable for this pincode. Please choose UPI, Card or Net Banking.',
        };
      }

      const now = new Date().toISOString();
      const orderSeq = 1001 + db.orders.length;
      const orderId = generateId('ord');
      const orderNumber = `DD-2026-${orderSeq}`;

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
        orderNumber,
        createdAt: now,
        updatedAt: now,
        status: parsed.data.paymentMethod === 'cod' ? 'Paid / Confirmed' : 'Pending Payment',
        paymentStatus: parsed.data.paymentMethod === 'cod' ? 'paid' : 'pending',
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
          estimatedDays: evalResult.delivery.zone?.estimatedDays || '3–5 business days',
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
            status: 'Pending Payment',
            timestamp: now,
            note: 'Order created with immutable package & liner composition snapshot',
            actor: 'System',
          },
          ...(parsed.data.paymentMethod === 'cod'
            ? [
                {
                  status: 'Paid / Confirmed' as const,
                  timestamp: now,
                  note: 'COD order confirmed for dispatch queue',
                  actor: 'System',
                },
              ]
            : []),
        ],
      };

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

      return { ok: true as const, order };
    });

    if (!txResult.ok) {
      return NextResponse.json({ error: txResult.error }, { status: txResult.status });
    }

    return NextResponse.json({ order: txResult.order }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Malformed JSON body' }, { status: 400 });
  }
}
