import { NextRequest, NextResponse } from 'next/server';
import { getAvailableStock } from '@/lib/domain';
import { publicProduct } from '@/lib/publicProduct';
import { readDb } from '@/lib/store';

export async function GET(req: NextRequest) {
  const db = await readDb();
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category')?.toLowerCase();
  const material = searchParams.get('material')?.toLowerCase();
  const search = searchParams.get('q')?.trim().toLowerCase();

  const products = db.products
    .filter((p) => p.active)
    .filter((p) => {
      if (category && category !== 'all' && p.category !== category) return false;
      if (material && material !== 'all' && !p.materialId.includes(material)) return false;
      if (search) {
        const hay = `${p.name} ${p.sku} ${p.sizeLabel} ${p.category}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    })
    .map((p) => ({
      ...publicProduct(p),
      availableStock: getAvailableStock(p),
      material: db.materials.find((m) => m.id === p.materialId),
      documents: db.complianceDocs.filter((d) => d.sku === p.sku || d.materialId === p.materialId),
    }));

  return NextResponse.json({ products, materials: db.materials });
}
