import { writeError } from '@/lib/store';
import { guard } from '@/lib/admin-access';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { generateId, withDbTransaction } from '@/lib/store';

const adjustSchema = z.object({
  productVariantId: z.string(),
  quantityDelta: z
    .number()
    .int()
    .refine((n) => n !== 0, 'Delta cannot be zero'),
  movementType: z.enum(['purchase', 'adjustment', 'return', 'damage']),
  reason: z.string().min(3),
});

export async function POST(req: NextRequest) {
  const denied = await guard(req);
  if (denied) return denied;
  try {
    const body = await req.json();
    const parsed = adjustSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid stock adjustment payload' },
        { status: 400 },
      );
    }

    const result = await withDbTransaction(
      { kind: 'product', id: parsed.data.productVariantId },
      (db) => {
        const prod = db.products.find(
          (p) => p.id === parsed.data.productVariantId,
        );
        if (!prod)
          return { ok: false as const, status: 404, error: 'SKU not found' };

        const nextStock = prod.stock + parsed.data.quantityDelta;
        if (
          nextStock < prod.reservedStock ||
          !Number.isSafeInteger(nextStock)
        ) {
          return {
            ok: false as const,
            status: 400,
            error: 'Stock must cover all reservations.',
          };
        }

        prod.stock = nextStock;
        const now = new Date().toISOString();
        const entry = {
          id: generateId('led'),
          productVariantId: prod.id,
          sku: prod.sku,
          movementType: parsed.data.movementType,
          quantityDelta: parsed.data.quantityDelta,
          reference: `ADJ-${Date.now().toString().slice(-6)}`,
          reason: parsed.data.reason,
          actor: 'Super Admin',
          createdAt: now,
        };
        db.inventoryLedger.unshift(entry);
        db.auditLogs.unshift({
          id: generateId('aud'),
          timestamp: now,
          actor: 'Super Admin',
          role: 'Super Admin',
          action: 'STOCK_ADJUSTED',
          entityType: 'inventory',
          entityId: prod.sku,
          summary: `${prod.sku}: ${parsed.data.quantityDelta > 0 ? '+' : ''}${parsed.data.quantityDelta} (${parsed.data.reason}). New stock: ${prod.stock}.`,
        });
        return { ok: true as const, product: prod, ledgerEntry: entry };
      },
    );

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status },
      );
    }
    return NextResponse.json(result);
  } catch (error) {
    return writeError(error);
  }
}
