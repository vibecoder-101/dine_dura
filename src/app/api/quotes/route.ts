import { writeError } from '@/lib/store';
import { guard } from '@/lib/admin-access';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { generateId, listRows, withDbTransaction } from '@/lib/store';

const customQuoteSchema = z.object({
  occasion: z.string().min(2),
  guestCount: z.number().int().min(1).max(10000),
  eventDate: z.string().optional(),
  contactName: z.string().min(2),
  phone: z.string().regex(/^\d{10}$/),
  email: z.string().email().optional().or(z.literal('')),
  pincode: z.string().regex(/^\d{6}$/),
  notes: z.string().optional(),
  selectedItems: z
    .array(
      z.object({
        productVariantId: z.string(),
        quantity: z.number().int().min(1).max(10000),
      }),
    )
    .min(1),
});

export async function GET(req: Request) {
  const denied = await guard(req);
  if (denied) return denied;
  return NextResponse.json(
    { quotes: await listRows('quotes') },
    { headers: { 'Cache-Control': 'private, no-store' } },
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = customQuoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            'Please provide valid contact details, pincode, and selected items.',
        },
        { status: 400 },
      );
    }

    const result = await withDbTransaction({ kind: 'quote' }, (db) => {
      const resolvedItems = parsed.data.selectedItems
        .map((sel) => {
          const prod = db.products.find(
            (p) => p.id === sel.productVariantId && p.active,
          );
          if (!prod) return null;
          return {
            productVariantId: prod.id,
            sku: prod.sku,
            name: prod.name,
            quantity: sel.quantity,
            unitPrice: prod.unitPrice,
            isLiner: prod.category === 'dustbin-liner',
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      const hasLiner = resolvedItems.some((i) => i.isLiner);
      if (!hasLiner) {
        const autoLiner =
          db.products.find((p) => p.id === 'sku-lin-lrg') ||
          db.products.find((p) => p.category === 'dustbin-liner');
        if (autoLiner) {
          const neededLiners = Math.max(
            1,
            Math.ceil(parsed.data.guestCount / 20),
          );
          resolvedItems.push({
            productVariantId: autoLiner.id,
            sku: autoLiner.sku,
            name: autoLiner.name,
            quantity: neededLiners,
            unitPrice: autoLiner.unitPrice,
            isLiner: true,
          });
        }
      }

      const estimatedTotal = resolvedItems.reduce(
        (s, i) => s + i.unitPrice * i.quantity,
        0,
      );
      const quote = {
        id: generateId('qt'),
        createdAt: new Date().toISOString(),
        occasion: parsed.data.occasion,
        guestCount: parsed.data.guestCount,
        eventDate: parsed.data.eventDate,
        contactName: parsed.data.contactName,
        phone: parsed.data.phone,
        email: parsed.data.email || undefined,
        pincode: parsed.data.pincode,
        notes: parsed.data.notes,
        selectedItems: resolvedItems.map((i) => ({
          productVariantId: i.productVariantId,
          sku: i.sku,
          name: i.name,
          quantity: i.quantity,
        })),
        linerIncluded: true,
        estimatedTotal,
        status: 'submitted' as const,
      };

      db.quotes.unshift(quote);
      db.auditLogs.unshift({
        id: generateId('aud'),
        timestamp: quote.createdAt,
        actor: 'Customer',
        role: 'System',
        action: 'QUOTE_SUBMITTED',
        entityType: 'quote',
        entityId: quote.id,
        summary: `Custom pack quote for ${quote.guestCount} guests (${quote.occasion}) — est. ₹${estimatedTotal}.`,
      });
      return quote;
    });

    return NextResponse.json({ quote: result }, { status: 201 });
  } catch (error) {
    return writeError(error);
  }
}
