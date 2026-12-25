import { packName } from '@/lib/catalogNames';
import { computePackageBreakdown, formatINR } from '@/lib/domain';
import { stories } from '@/lib/materialStories';
import { readDb } from '@/lib/store';
import { occasionPhotos } from '@/lib/occasionPhotos';
import { packPoster, packView } from '@/lib/studio';
import { HomeShowcase } from '@/components/HomeShowcase';
import type {
  OccasionCapacityOption,
  OccasionPackStyle,
} from '@/components/OccasionPicker';

export const dynamic = 'force-dynamic';

function shortItemLabel(name: string, isLiner: boolean, qty: number): string {
  if (isLiner) return qty > 1 ? 'Waste bags' : 'Waste bag';
  return name
    .replace(/10" 3-Compartment Bagasse Meal Tray/i, '10" 3CT trays')
    .replace(/11" Sugarcane Bagasse Dinner Plate/i, '11" bagasse plates')
    .replace(/10" Sugarcane Bagasse Plate/i, '10" bagasse plates')
    .replace(/7" Sugarcane Bagasse Snack Plate/i, '7" bagasse plates')
    .replace(/Sugarcane Bagasse.*Plate/i, 'bagasse plates')
    .replace(/180ml Sugarcane Bagasse Bowl/i, '180ml bagasse bowls')
    .replace(/12" Areca Palm-Leaf Dinner Plate/i, '12" Areca plates')
    .replace(/10" Areca Palm-Leaf Plate/i, '10" Areca plates')
    .replace(/8" Areca Palm-Leaf Snack Plate/i, '8" Areca plates')
    .replace(/4" Areca Palm-Leaf Bowl/i, '4" Areca bowls')
    .replace(/210ml Kraft Ripple Paper Cup/i, '210ml ripple cups')
    .replace(/150ml Double-Wall Kraft Paper Cup/i, '150ml double-wall cups')
    .replace(/140mm Wooden Spoon/i, 'wooden spoons')
    .replace(/140mm Wooden Fork/i, 'wooden forks')
    .replace(/Napkins \(1 Pocket Tissue Pack\)/i, 'pocket tissues')
    .replace(/Soft Table Napkins \(2-Ply\)/i, 'table napkins')
    .trim();
}

function getStyleMeta(
  occasionSlug: string,
  rawEdition: string,
): { key: string; title: string; subtitle: string; materialTag: string; order: number } {
  const lower = rawEdition.toLowerCase();
  if (occasionSlug === 'travel') {
    if (lower.includes('circular')) {
      return {
        key: 'circular',
        title: 'Round plate and bowl',
        subtitle: '10" plate · 180ml bowl · Bagasse',
        materialTag: 'Sugarcane Bagasse',
        order: 1,
      };
    }
    return {
      key: '3ct',
      title: 'Meal tray',
      subtitle: '10" 3-compartment tray · Bagasse',
      materialTag: 'Sugarcane Bagasse',
      order: 0,
    };
  }
  if (occasionSlug === 'meal') {
    if (lower === 'classic') {
      return {
        key: 'classic',
        title: 'Classic',
        subtitle: 'Light · Sturdy · Eco-friendly',
        materialTag: 'Sugarcane Bagasse',
        order: 0,
      };
    }
    if (lower === 'elite') {
      return {
        key: 'elite',
        title: 'Elite',
        subtitle: 'Natural · Premium look',
        materialTag: 'Areca Palm-Leaf',
        order: 1,
      };
    }
    return {
      key: 'mixed',
      title: 'Eco Fusion',
      subtitle: '12" Areca + 7" & 180ml bagasse',
      materialTag: 'Areca + Bagasse',
      order: 2,
    };
  }
  if (occasionSlug === 'snacks') {
    if (lower === 'elite') {
      return {
        key: 'elite',
        title: 'Elite',
        subtitle: '8" + 10" Areca · Natural grain',
        materialTag: 'Areca Palm-Leaf',
        order: 1,
      };
    }
    return {
      key: 'classic',
      title: 'Classic',
      subtitle: '7" + 10" Bagasse · Light & sturdy',
      materialTag: 'Sugarcane Bagasse',
      order: 0,
    };
  }
  if (occasionSlug === 'prasad') {
    return {
      key: 'standard',
      title: 'Traditional Offerings Set',
      subtitle: '7" Bagasse plate · Dual bowls · 150ml cups',
      materialTag: 'Bagasse + Areca',
      order: 0,
    };
  }
  if (occasionSlug === 'pooja') {
    return {
      key: 'standard',
      title: 'Complete Ceremonial Set',
      subtitle: '12" Areca · 7" Bagasse · Dual cups & bowls',
      materialTag: 'Areca + Bagasse',
      order: 0,
    };
  }
  return {
    key: lower || 'standard',
    title: rawEdition || 'Standard Pack',
    subtitle: 'Complete serving set with waste bag',
    materialTag: 'Eco Tableware',
    order: 0,
  };
}

export default async function HomePage() {
  const db = await readDb();
  const occasions = db.occasions
    .filter((o) => o.active && o.featuredOnHome)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const packs = db.packages
    .filter((p) => p.publishStatus === 'published' && p.featuredOnHome)
    .flatMap((p) => {
      const activeVariants = p.variants.filter((v) => v.active);
      if (!activeVariants.length) return [];
      const prices = activeVariants.map((v) => v.basePrice);

      // Group active variants by style/edition while preserving every guest capacity inside each style.
      const styleMap = new Map<string, OccasionPackStyle & { order: number }>();

      for (const v of activeVariants) {
        const meta = getStyleMeta(p.occasionSlug, v.edition || v.label);
        const studioImg = packPoster(p.occasionSlug, v.edition) || p.studioImage;

        const breakdown = computePackageBreakdown(db, v, 1);
        const contents = breakdown.items.map((item) => ({
          label: shortItemLabel(item.name, item.isLiner, item.quantityPerPack),
          qty: item.quantityPerPack,
          isLiner: item.isLiner,
        }));
        const contentsSummary = contents
          .map((item) => `${item.qty} × ${item.label}`)
          .join(' · ');

        const capacity: OccasionCapacityOption = {
          id: v.id,
          sku: v.sku,
          guests: v.servesCount,
          label: `${v.servesCount} Guests`,
          price: formatINR(v.basePrice),
          priceValue: v.basePrice,
          contents,
          contentsSummary,
        };

        const existing = styleMap.get(meta.key);
        if (existing) {
          existing.capacities.push(capacity);
        } else {
          const slides = occasionPhotos(packView(p.occasionSlug, v.edition));
          styleMap.set(meta.key, {
            id: meta.key,
            name: packName(p.name, v.edition),
            title: meta.title,
            subtitle: meta.subtitle,
            materialTag: meta.materialTag,
            image: studioImg,
            slides,
            isStudioFallback: !slides.length,
            capacities: [capacity],
            order: meta.order,
          });
        }
      }

      const styles = [...styleMap.values()]
        .sort((a, b) => a.order - b.order)
        .map((entry) => ({
          id: entry.id,
          name: entry.name,
          title: entry.title,
          subtitle: entry.subtitle,
          materialTag: entry.materialTag,
          image: entry.image,
          slides: entry.slides,
          isStudioFallback: entry.isStudioFallback,
          capacities: [...entry.capacities].sort((a, b) => a.guests - b.guests),
        }));

      const allGuestCounts = [
        ...new Set(activeVariants.map((v) => v.servesCount)),
      ].sort((a, b) => a - b);

      return [
        {
          slug: p.slug,
          occasion: p.occasionSlug,
          guests: p.servingRangeLabel,
          allGuestCounts,
          price:
            (new Set(prices).size > 1 ? 'From ' : '') +
            formatINR(Math.min(...prices)),
          styles,
        },
      ];
    });

  // Only pieces that come in a pack are shown, because nothing is sold singly.
  const packed = new Set(
    db.packages
      .filter((p) => p.publishStatus === 'published')
      .flatMap((p) => p.variants.filter((v) => v.active))
      .flatMap((v) => v.items.map((item) => item.productVariantId)),
  );
  const pieces = stories.flatMap((story) => {
    const p = db.products.find(
      (p) => p.active && p.sku === story.sku && packed.has(p.id),
    );
    return p
      ? [
          {
            ...story,
            size: p.sizeLabel,
            photo: p.realImage || p.image,
          },
        ]
      : [];
  });

  return <HomeShowcase occasions={occasions} packs={packs} pieces={pieces} />;
}
