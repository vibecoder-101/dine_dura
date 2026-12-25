import { packEdition, packName, shopName, travelStyle } from './catalogNames';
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
  /** Exact name from the client's sheet. */
  title: string;
  /** Edition, or the tray or plate of a travel pack. Empty for single styles. */
  name: string;
  /** One of each of these goes to every guest. */
  pieces: SettingPiece[];
  fork: boolean;
  spoon: boolean;
  /** Everything in the box. One count for each entry in `guests`. */
  contents: { sku: string; name: string; counts: number[] }[];
};
export type CatalogPack = {
  slug: string;
  occasion: string;
  guests: number[];
  styles: PlaceSetting[];
};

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
        const style =
          pkg.occasionSlug === 'travel'
            ? travelStyle(variant.edition)
            : packEdition(variant.edition);
        const existing = styles.get(style);
        const items = computePackageBreakdown(db, variant, 1).items;
        if (existing) {
          existing.guests.push(variant.servesCount);
          for (const row of existing.contents) {
            row.counts.push(items.find((item) => item.sku === row.sku)?.quantityPerPack ?? 0);
          }
          continue;
        }
        const each = items.filter(
          (item) => item.quantityPerPack === variant.servesCount,
        );
        styles.set(style, {
          key: variant.id,
          sku: variant.sku,
          guests: [variant.servesCount],
          poster: packPoster(pkg.occasionSlug, variant.edition) || pkg.studioImage,
          title: packName(pkg.name, variant.edition),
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
          contents: items.map((item) => ({
            sku: item.sku,
            name: shopName(item.name),
            counts: [item.quantityPerPack],
          })),
        });
      }
      return {
        slug: pkg.slug,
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
