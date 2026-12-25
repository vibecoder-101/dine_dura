import { computePackageBreakdown, formatINR } from '@/lib/domain';
import { stories } from '@/lib/materialStories';
import { readDb } from '@/lib/store';
import { packView } from '@/lib/studio';
import { HomeShowcase } from '@/components/HomeShowcase';
import type {
  OccasionCapacityOption,
  OccasionPackStyle,
  OccasionSlide,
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

function getStyleSlides(
  occasionSlug: string,
  styleKey: string,
  fallbackStudio: string,
): { slides: OccasionSlide[]; isStudioFallback?: boolean } {
  if (occasionSlug === 'meal') {
    if (styleKey === 'classic') {
      return {
        slides: [
          {
            src: '/images/occasions/meal-classic-1.webp',
            alt: 'Team buffet lunch served on Classic Bagasse 11-inch plates, bowls and ripple cups',
            caption: 'Office & team buffet',
          },
          {
            src: '/images/occasions/meal-classic-2.webp',
            alt: 'Outdoor community family lunch served with Classic Bagasse tableware stacks',
            caption: 'Community family lunch',
          },
          {
            src: '/images/occasions/meal-classic-3.webp',
            alt: 'Home family dinner table set with Classic Bagasse plates, bowls, cups and wooden cutlery',
            caption: 'Home family dinner',
          },
        ],
      };
    }
    if (styleKey === 'elite') {
      return {
        slides: [
          {
            src: '/images/occasions/meal-elite-1.webp',
            alt: 'Festive outdoor feast served on Elite Areca 12-inch plates, 8-inch plates and 4-inch bowls',
            caption: 'Festive outdoor feast',
          },
        ],
      };
    }
    if (styleKey === 'mixed') {
      return {
        slides: [
          {
            src: '/images/occasions/meal-mixed-1.webp',
            alt: 'Evening garden gathering with 12-inch Areca plates and bagasse side plates and bowls',
            caption: 'Garden family gathering',
          },
          {
            src: '/images/occasions/meal-mixed-2.webp',
            alt: 'Indoor family dining table using Areca dinner plates paired with bagasse bowls',
            caption: 'Family dining table',
          },
        ],
      };
    }
  }

  if (occasionSlug === 'travel') {
    if (styleKey.includes('circular') || styleKey === 'round') {
      return {
        slides: [
          {
            src: '/images/occasions/travel-circular.webp',
            alt: 'Family of four enjoying a lakeside road trip meal on 10-inch round bagasse plates and 180ml bowls with wooden cutlery and pocket tissues',
            caption: 'Family road trip picnic',
          },
        ],
      };
    }
    return {
      slides: [
        {
          src: '/images/occasions/travel-3ct.webp',
          alt: 'Road trip meal served in 10-inch 3-compartment bagasse trays with wooden cutlery, tissues and waste bag',
          caption: 'Road trip & picnic setup',
        },
      ],
    };
  }

  if (occasionSlug === 'prasad') {
    return {
      slides: [
        {
          src: '/images/occasions/prasad.webp',
          alt: 'Festive prasad offerings arranged with palm-leaf bowls, ribbed cups, napkin and wooden cutlery',
          caption: 'Temple & festive offerings',
        },
      ],
    };
  }

  if (occasionSlug === 'pooja') {
    return {
      slides: [
        {
          src: '/images/occasions/pooja.webp',
          alt: 'Pooja ceremony setup with 12-inch Areca plates, 7-inch bagasse plates, both bowls, both cup sizes and waste bag',
          caption: 'Complete ceremonial kit',
        },
      ],
    };
  }

  if (occasionSlug === 'snacks') {
    if (styleKey === 'elite') {
      return {
        slides: [
          {
            src: '/images/occasions/snacks-elite.webp',
            alt: 'Kids birthday party snacks served on Areca palm-leaf plates with 210ml kraft ripple cups',
            caption: 'Birthday & festive snacks',
          },
        ],
      };
    }
    return {
      slides: [
        {
          src: '/images/occasions/snacks-classic.webp',
          alt: 'Kids birthday party snacks served on 7-inch and 10-inch Classic Bagasse plates with ripple cups and a waste bag',
          caption: 'Birthdays & tea gatherings',
        },
      ],
    };
  }

  return {
    slides: [{ src: fallbackStudio, alt: 'Pack preview' }],
    isStudioFallback: true,
  };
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
      title: 'Mixed',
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
        const viewKey = packView(p.occasionSlug, v.edition || v.label);
        const studioImg = viewKey ? `/images/atelier/${viewKey}.webp` : p.studioImage;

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
          const slideData = getStyleSlides(p.occasionSlug, meta.key, studioImg);
          styleMap.set(meta.key, {
            id: meta.key,
            title: meta.title,
            subtitle: meta.subtitle,
            materialTag: meta.materialTag,
            image: studioImg,
            slides: slideData.slides,
            isStudioFallback: slideData.isStudioFallback,
            capacities: [capacity],
            order: meta.order,
          });
        }
      }

      const styles = [...styleMap.values()]
        .sort((a, b) => a.order - b.order)
        .map((entry) => ({
          id: entry.id,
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
