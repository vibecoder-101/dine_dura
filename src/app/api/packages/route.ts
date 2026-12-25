import { NextRequest, NextResponse } from 'next/server';
import { computePackageBreakdown, summarizeContents } from '@/lib/domain';
import { readDb } from '@/lib/store';

export async function GET(req: NextRequest) {
  const db = await readDb();
  const { searchParams } = new URL(req.url);
  const occasion = searchParams.get('occasion')?.toLowerCase();
  const material = searchParams.get('material')?.toLowerCase();
  const featured = searchParams.get('featured');
  const maxGuests = searchParams.get('guests') ? Number(searchParams.get('guests')) : undefined;
  const search = searchParams.get('q')?.trim().toLowerCase();

  const published = db.packages.filter((p) => p.publishStatus === 'published');

  const enriched = published
    .filter((p) => {
      if (occasion && occasion !== 'all' && p.occasionSlug !== occasion) return false;
      if (featured === 'true' && !p.featuredOnHome) return false;
      if (material && material !== 'all') {
        const hasMat = p.variants.some((v) => {
          const b = computePackageBreakdown(db, v, 1);
          return b.items.some(
            (i) =>
              i.materialId.toLowerCase().includes(material) ||
              i.materialName.toLowerCase().includes(material)
          );
        });
        if (!hasMat) return false;
      }
      if (maxGuests && Number.isFinite(maxGuests)) {
        const fits = p.variants.some((v) => v.servesCount >= maxGuests);
        if (!fits) return false;
      }
      if (search) {
        const hay = `${p.name} ${p.tagline} ${p.occasionSlug} ${p.homeMaterialLabel} ${p.servingRangeLabel}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    })
    .map((pkg) => {
      const activeVariants = pkg.variants.filter((v) => v.active);
      const minPrice = Math.min(...activeVariants.map((v) => v.basePrice));
      const variantsWithStock = activeVariants.map((v) => {
        const b = computePackageBreakdown(db, v, 1);
        return {
          ...v,
          maxAvailablePacks: b.maxAvailablePacks,
          hasMandatoryLiner: b.hasMandatoryLiner,
          linerCount: b.linerCountTotal,
          summaryText: summarizeContents(db, v),
          breakdown: b.items,
        };
      });
      const totalAvailable = Math.max(...variantsWithStock.map((v) => v.maxAvailablePacks), 0);
      return {
        ...pkg,
        minPrice,
        totalAvailable,
        variants: variantsWithStock,
      };
    });

  return NextResponse.json({ packages: enriched });
}
