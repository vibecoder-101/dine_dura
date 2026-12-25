import { guard } from '@/lib/admin-access';
import { NextResponse } from 'next/server';
import { computePackageBreakdown, getAvailableStock } from '@/lib/domain';
import { readDb } from '@/lib/store';

export async function GET(req: Request) {
  const denied = await guard(req);
  if (denied) return denied;
  const db = await readDb(true);

  const totalRevenue = db.orders
    .filter((o) => o.paymentStatus === 'paid' && o.paymentMethod === 'cod')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const pendingOrders = db.orders.filter(
    (o) => !['Delivered', 'Cancelled', 'Refunded'].includes(o.status),
  ).length;

  const lowStockProducts = db.products.filter(
    (p) => getAvailableStock(p) <= p.reorderThreshold,
  );

  const packagesSummary = db.packages.map((pkg) => ({
    ...pkg,
    variants: pkg.variants.map((v) => {
      const b = computePackageBreakdown(db, v, 1);
      return {
        ...v,
        maxAvailablePacks: b.maxAvailablePacks,
        hasMandatoryLiner: b.hasMandatoryLiner,
        linerCountTotal: b.linerCountTotal,
        limitingComponentName: b.limitingComponent?.name,
        breakdown: b.items,
      };
    }),
  }));

  return NextResponse.json({
    metrics: {
      totalOrders: db.orders.length,
      totalRevenue,
      pendingOrders,
      lowStockCount: lowStockProducts.length,
      openQuotes: db.quotes.filter((q) => q.status === 'submitted').length,
      pendingDocs: db.complianceDocs.filter((d) => d.status === 'pending')
        .length,
    },
    packages: packagesSummary,
    products: db.products.map((p) => ({
      ...p,
      availableStock: getAvailableStock(p),
      material: db.materials.find((m) => m.id === p.materialId)?.name,
    })),
    orders: [...db.orders].sort((a, b) =>
      a.orderNumber.localeCompare(b.orderNumber, undefined, {
        numeric: true,
        sensitivity: 'base',
      }),
    ),
    quotes: db.quotes,
    complianceDocs: db.complianceDocs,
    materials: db.materials,
    inventoryLedger: db.inventoryLedger.slice(0, 40),
    auditLogs: db.auditLogs.slice(0, 30),
  });
}
