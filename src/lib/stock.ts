import type { DatabaseState, Order } from './types';
import { generateId } from './store';
export function settleStock(
  db: DatabaseState,
  order: Order,
  mode: 'sale' | 'release',
) {
  const demand = new Map<string, number>();
  for (const line of order.items)
    for (const c of line.components)
      demand.set(c.sku, (demand.get(c.sku) || 0) + c.quantitySnapshot);
  for (const [sku, qty] of demand) {
    const p = db.products.find((p) => p.sku === sku);
    if (!p || p.stock < qty || p.reservedStock < qty)
      throw Error('Reservation mismatch');
    p.reservedStock -= qty;
    if (mode === 'sale') p.stock -= qty;
    db.inventoryLedger.unshift({
      id: generateId('led'),
      productVariantId: p.id,
      sku,
      movementType: mode,
      quantityDelta: mode === 'sale' ? -qty : qty,
      reference: order.orderNumber,
      reason:
        mode === 'sale'
          ? 'Committed reserved stock'
          : 'Cancelled before dispatch',
      actor: 'System',
      createdAt: new Date().toISOString(),
    });
  }
}
