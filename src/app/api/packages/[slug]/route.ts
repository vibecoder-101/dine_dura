import { NextResponse } from 'next/server';
import { computePackageBreakdown, getAvailableStock } from '@/lib/domain';
import { publicProduct } from '@/lib/publicProduct';
import { readDb } from '@/lib/store';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const db = await readDb();
  const pkg = db.packages.find((p) => p.slug === slug && p.publishStatus === 'published');
  if (!pkg) {
    return NextResponse.json({ error: 'Package not found' }, { status: 404 });
  }

  const variants = pkg.variants
    .filter((v) => v.active)
    .map((v) => {
      const b = computePackageBreakdown(db, v, 1);
      return {
        ...v,
        maxAvailablePacks: b.maxAvailablePacks,
        limitingComponent: b.limitingComponent,
        hasMandatoryLiner: b.hasMandatoryLiner,
        linerCountTotal: b.linerCountTotal,
        breakdown: b.items,
      };
    });

  const addons = db.products
    .filter((p) => p.active && p.isAddonEligible)
    .map((p) => ({
      ...publicProduct(p),
      availableStock: getAvailableStock(p),
      material: db.materials.find((m) => m.id === p.materialId),
    }));

  return NextResponse.json({
    package: { ...pkg, variants },
    addons,
    materials: db.materials,
  });
}
