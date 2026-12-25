import { shopMaterial, shopName, soldInPacksOf } from './catalogNames';
import { customerText } from './customerCopy';
import { getAvailableStock } from './domain';
import { readDb } from './store';
import { studioPiece } from './studio';

export async function catalogue() {
  const db = await readDb();
  return db.products
    .filter((p) => p.active)
    .map((p) => {
      const material = db.materials.find((m) => m.id === p.materialId);
      const paperCutlery = p.sku.endsWith('-PAP');
      const packOf = soldInPacksOf(p.id);
      return {
        id: p.id,
        slug: p.slug,
        sku: p.sku,
        name: shopName(p.name),
        category: p.category,
        size: packOf > 1 ? packOf + ' sheets in a pack' : p.sizeLabel,
        capacity: p.capacity,
        compartments: p.compartments,
        unit: packOf > 1 ? 'pack' : p.unitLabel,
        /** Stock units (sheets) in one selling unit; 1 for everything else. */
        packOf,
        price: p.unitPrice * packOf,
        available: Math.floor(getAvailableStock(p) / packOf),
        photo: studioPiece(p.sku) || p.realImage || p.image,
        material: paperCutlery
          ? 'Paper'
          : shopMaterial(material?.slug, material?.shortName),
        materialSlug: paperCutlery ? undefined : material?.slug,
        guidance: customerText(p.useGuidance),
        coating: customerText(p.coatingNote),
        disposal: customerText(p.disposalNote),
        pending: material?.verificationStatus !== 'verified',
      };
    });
}
export type PieceInfo = Awaited<ReturnType<typeof catalogue>>[number];
