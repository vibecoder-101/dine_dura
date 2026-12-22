import { formatINR } from '@/lib/domain';
import { stories } from '@/lib/materialStories';
import { readDb } from '@/lib/store';
import { HomeShowcase } from '@/components/HomeShowcase';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const db = readDb();
  const occasions = db.occasions
    .filter((o) => o.active && o.featuredOnHome)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const packs = db.packages
    .filter((p) => p.publishStatus === 'published' && p.featuredOnHome)
    .flatMap((p) => {
      const prices = p.variants.filter((v) => v.active).map((v) => v.basePrice);
      if (!prices.length) return [];
      return [
        {
          slug: p.slug,
          occasion: p.occasionSlug,
          guests: p.servingRangeLabel,
          price:
            (new Set(prices).size > 1 ? 'From ' : '') +
            formatINR(Math.min(...prices)),
        },
      ];
    });
  const pieces = stories.flatMap((story) => {
    const p = db.products.find((p) => p.active && p.sku === story.sku);
    return p
      ? [
          {
            ...story,
            slug: p.slug,
            size: p.sizeLabel,
            price: formatINR(p.unitPrice),
            unit: p.unitLabel,
            photo: p.realImage || p.image,
          },
        ]
      : [];
  });
  return <HomeShowcase occasions={occasions} packs={packs} pieces={pieces} />;
}
