import boxPlaces from './boxPlaces.json';
import { packEdition, packName, travelStyle } from './catalogNames';
import { computePackageBreakdown, formatINR } from './domain';
import { packView } from './studio';
import type { ComputedPackageItem, DatabaseState } from './types';

/** Middle, foot, width and height of a piece, as shares of the box picture. */
export type Place = [x: number, foot: number, width: number, height: number];

export type PackSize = {
  guests: number;
  price: string;
  perGuest: string;
  value: number;
  href: string;
  /** The box with its pieces on a clear background, when it has been drawn. */
  box?: string;
  pieces: { name: string; count: number; place?: Place }[];
};
export type HomePack = {
  key: string;
  /** Exact name from the client's sheet. */
  name: string;
  /** Tells apart the two travel packs, which share one name. */
  style: string;
  edition: string;
  made: string;
  photo: string;
  sizes: PackSize[];
};

const order = [
  'meal-mixed',
  'meal-classic',
  'meal-elite',
  'snacks-classic',
  'snacks-elite',
  'pooja',
  'prasad',
  'travel-3ct',
  'travel-circular',
  'family',
  'function',
];

const plural = (word: string, n: number) => (n === 1 ? word : word + 's');

function piece(item: ComputedPackageItem) {
  const n = item.quantityPerPack;
  const size = /\d+\s*(?:inch|ml)/i.exec(item.sizeLabel)?.[0] ?? '';
  const made =
    item.materialId === 'mat-areca'
      ? 'areca'
      : item.materialId === 'mat-bagasse'
        ? 'sugarcane'
        : '';
  if (item.isLiner) return { name: plural('waste bag', n), count: n };
  switch (item.category) {
    case 'tray':
      return { name: `${size} meal ${plural('tray', n)}`, count: n };
    case 'cutlery':
      return {
        name: `wooden ${plural(/-FRK-/.test(item.sku) ? 'fork' : 'spoon', n)}`,
        count: n,
      };
    case 'napkin':
      // Pocket tissues are counted in sheets, 15 to a pocket pack.
      return /PKT/.test(item.sku)
        ? n % 15
          ? { name: 'tissues', count: n }
          : { name: plural('pocket tissue pack', n / 15), count: n / 15 }
        : { name: plural('table napkin', n), count: n };
    default:
      return {
        name: [size, made, plural(item.category, n)].filter(Boolean).join(' '),
        count: n,
      };
  }
}

/** Every pack on sale, with live prices and contents, for the home page. */
export function homePacks(db: DatabaseState): HomePack[] {
  const packs = new Map<string, HomePack>();
  for (const pkg of db.packages) {
    if (pkg.publishStatus !== 'published') continue;
    for (const v of pkg.variants) {
      if (!v.active) continue;
      const items = computePackageBreakdown(db, v, 1).items;
      const travel = pkg.occasionSlug === 'travel';
      const style = travel ? travelStyle(v.edition) : '';
      const id = v.id.replace(/^var-/, '');
      const spots = (boxPlaces as Record<string, Record<string, number[]>>)[id];
      const areca = items.some((i) => i.materialId === 'mat-areca');
      const cane = items.some((i) => i.materialId === 'mat-bagasse');
      const key = packView(pkg.occasionSlug, v.edition) || pkg.slug;
      const pack = packs.get(pkg.id + key) ?? {
        key,
        name: packName(pkg.name, v.edition),
        style,
        edition: packEdition(v.edition),
        made:
          areca && cane
            ? 'Areca palm leaf and sugarcane'
            : areca
              ? 'Areca palm leaf'
              : 'Sugarcane',
        // Plain studio photos: the home page shows no party or wedding decor.
        photo: order.includes(key)
          ? `/images/home/packs/${key}.webp`
          : pkg.studioImage,
        sizes: [],
      };
      pack.sizes.push({
        guests: v.servesCount,
        price: formatINR(v.basePrice),
        perGuest: formatINR(Math.round(v.basePrice / v.servesCount)),
        value: v.basePrice,
        href: `/pack/${pkg.slug}?variant=${encodeURIComponent(v.sku)}`,
        box: spots && `/images/home/boxes/${id}.webp`,
        pieces: items.map((item) => ({
          ...piece(item),
          place: spots?.[
            item.isLiner ? 'LIN' : item.sku.replace(/^DD-/, '')
          ] as Place | undefined,
        })),
      });
      pack.sizes.sort((a, b) => a.guests - b.guests);
      packs.set(pkg.id + key, pack);
    }
  }
  const place = (key: string) =>
    order.includes(key) ? order.indexOf(key) : order.length;
  return [...packs.values()].sort((a, b) => place(a.key) - place(b.key));
}
