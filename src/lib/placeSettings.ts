import { shopLabel, shopName } from './catalogNames';
import { computePackageBreakdown } from './domain';
import { packPoster } from './studio';
import type { DatabaseState } from './types';

export type SettingPiece = {
  sku: string;
  kind: 'plate' | 'tray' | 'bowl' | 'cup';
  /** "12 inch", "180 ml" */
  size: string;
  inches?: number;
  areca: boolean;
};
export type PlaceSetting = {
  key: string;
  sku: string;
  poster: string;
  guests: number[];
  name: string;
  /** One of each of these goes to every guest. */
  pieces: SettingPiece[];
  fork: boolean;
  spoon: boolean;
};
export type CatalogPack = {
  slug: string;
  name: string;
  occasion: string;
  guests: number[];
  styles: PlaceSetting[];
};

/** Short names for the two travel boxes, which the shop lists by box edition. */
function styleName(edition?: string) {
  if (!edition) return '';
  if (/3CT/i.test(edition)) return 'Meal tray';
  if (/circular/i.test(edition)) return 'Round plate';
  return shopLabel(edition).replace(/ Edition$/i, '');
}

const order = { tray: 0, plate: 1, bowl: 2, cup: 3 } as const;
const isTableware = (kind: string): kind is keyof typeof order => kind in order;

/** Published packs with what one guest receives, read from the live pack contents. */
export function catalogPacks(db: DatabaseState): CatalogPack[] {
  return db.packages
    .filter((pkg) => pkg.publishStatus === 'published')
    .map((pkg) => {
      const variants = pkg.variants.filter((v) => v.active);
      const styles = new Map<string, PlaceSetting>();
      for (const variant of variants) {
        const style = styleName(variant.edition);
        const existing = styles.get(style);
        if (existing) {
          existing.guests.push(variant.servesCount);
          continue;
        }
        const each = computePackageBreakdown(db, variant, 1).items.filter(
          (item) => item.quantityPerPack === variant.servesCount,
        );
        styles.set(style, {
          key: variant.id,
          sku: variant.sku,
          guests: [variant.servesCount],
          poster: packPoster(pkg.occasionSlug, variant.edition) || pkg.studioImage,
          name: style,
          pieces: each
            .flatMap((item) => {
              if (!isTableware(item.category)) return [];
              const inches = /(\d+)\s*inch/.exec(item.sizeLabel)?.[1];
              return [
                {
                  sku: item.sku,
                  kind: item.category,
                  size: inches ? inches + ' inch' : item.sizeLabel,
                  inches: inches ? Number(inches) : undefined,
                  areca: item.materialId === 'mat-areca',
                },
              ];
            })
            .sort(
              (a, b) =>
                order[a.kind] - order[b.kind] ||
                (b.inches ?? 0) - (a.inches ?? 0),
            ),
          fork: each.some((item) => /-FRK-/.test(item.sku)),
          spoon: each.some((item) => /-SPN-/.test(item.sku)),
        });
      }
      return {
        slug: pkg.slug,
        name: shopName(pkg.name),
        occasion: pkg.occasionSlug,
        guests: [...new Set(variants.map((v) => v.servesCount))].sort(
          (a, b) => a - b,
        ),
        styles: [...styles.values()],
      };
    });
}

export function guestLabel(guests: number[]) {
  return (
    guests.join(' or ') + (guests.at(-1) === 1 ? ' guest' : ' guests')
  );
}
