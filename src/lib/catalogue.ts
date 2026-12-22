import { getAvailableStock } from './domain';
import { readDb } from './store';

export function catalogue() {
  const db = readDb();
  return db.products
    .filter((p) => p.active)
    .map((p) => {
      const material = db.materials.find((m) => m.id === p.materialId);
      const reference =
        p.category === 'dustbin-liner'
          ? 'Package reference • Liner not pictured'
          : p.sku === 'DD-ARE-10-PLT'
            ? '8 inch plate shown for material reference'
            : p.category === 'napkin'
              ? 'Representative napkin photo'
              : undefined;
      return {
        id: p.id,
        slug: p.slug,
        sku: p.sku,
        name: p.name,
        category: p.category,
        size: p.sizeLabel,
        capacity: p.capacity,
        compartments: p.compartments,
        unit: p.unitLabel,
        price: p.unitPrice,
        available: getAvailableStock(p),
        photo: p.realImage || p.image,
        reference,
        material: p.sku.endsWith('-PAP')
          ? 'Paper'
          : material?.shortName || 'Other',
        materialSlug: p.sku.endsWith('-PAP') ? undefined : material?.slug,
        guidance: p.useGuidance,
        coating: p.coatingNote,
        disposal: p.disposalNote,
        pending: material?.verificationStatus !== 'verified',
      };
    });
}
export type PieceInfo = ReturnType<typeof catalogue>[number];
