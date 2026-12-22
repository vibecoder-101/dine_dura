import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { generateId, withDbTransaction } from '@/lib/store';

const adjustSchema = z.object({
  productVariantId: z.string(),
  quantityDelta: z.number().int().refine((n) => n !== 0, 'Delta cannot be zero'),
  movementType: z.enum(['purchase', 'adjustment', 'return', 'damage']),
  reason: z.string().min(3),
  actorRole: z
    .enum(['Super Admin', 'Catalogue Manager', 'Operations Manager', 'Customer Support'])
    .optional()
    .default('Operations Manager'),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = adjustSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid stock adjustment payload' }, { status: 400 });
    }

    if (parsed.data.actorRole === 'Customer Support') {
      return NextResponse.json(
        { error: 'Permission denied: Customer Support cannot adjust warehouse stock.' },
        { status: 403 }
      );
    }

    const result = await withDbTransaction((db) => {
      const prod = db.products.find((p) => p.id === parsed.data.productVariantId);
      if (!prod) return { ok: false as const, status: 404, error: 'SKU not found' };

      const nextStock = prod.stock + parsed.data.quantityDelta;
      if (nextStock < 0) {
        return { ok: false as const, status: 400, error: 'Stock cannot go negative.' };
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
        actor: parsed.data.actorRole,
        createdAt: now,
      };
      db.inventoryLedger.unshift(entry);
      db.auditLogs.unshift({
        id: generateId('aud'),
        timestamp: now,
        actor: parsed.data.actorRole,
        role: parsed.data.actorRole,
        action: 'STOCK_ADJUSTED',
        entityType: 'inventory',
        entityId: prod.sku,
        summary: `${prod.sku}: ${parsed.data.quantityDelta > 0 ? '+' : ''}${parsed.data.quantityDelta} (${parsed.data.reason}). New stock: ${prod.stock}.`,
      });
      return { ok: true as const, product: prod, ledgerEntry: entry };
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: 'Malformed JSON' }, { status: 400 });
  }
}
