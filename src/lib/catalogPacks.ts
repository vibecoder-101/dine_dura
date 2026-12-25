import { packEdition, packName, shopMaterial, travelStyle } from './catalogNames';
import { computePackageBreakdown } from './domain';
import { deliveryBox } from './packaging';
import { descriptions, packPoster, packView } from './studio';
import type { ComputedPackageItem, DatabaseState } from './types';

export type TablewareMaterial = 'areca' | 'sugarcane';
export type CatalogPack = {
  key: string;
  occasion: string;
  /** Exact name from the client's sheet. */
  name: string;
  /** Tells apart the two travel packs, which share one name. */
  style: string;
  href: string;
  picture: string;
  text: string;
  /** What the plates, trays and bowls are made with. */
  made: TablewareMaterial[];
  /** Every piece in the pack, listed under its material. */
  parts: { material: string; pieces: string[] }[];
  guests: number[];
};

/** Two of these share a page, so the order also decides the pairs. */
const pages = [
  'meal-classic',
  'meal-mixed',
  'meal-elite',
  'function',
  'snacks-classic',
  'snacks-elite',
  'pooja',
  'prasad',
  'travel-3ct',
  'travel-circular',
  'family',
];

const text: Record<string, string> = {
  'meal-classic':
    'Two sugarcane plates per guest keep starters separate from the main course. Serve curry or dessert in the bowl.',
  'meal-mixed':
    'An areca palm leaf dinner plate with a white sugarcane side plate and bowl.',
  'meal-elite':
    'A matching palm leaf dinner plate, side plate and bowl bring the natural grain of areca to each place setting.',
  function:
    'A buffet for fifty, with dinner plates, side plates, bowls and cups counted for the whole gathering.',
  'snacks-classic':
    'Serve savouries on the larger sugarcane plate and save the smaller plate for a slice of cake.',
  'snacks-elite':
    'Two sizes of palm leaf plate and a ripple cup for each guest at afternoon tea.',
  pooja:
    'For a meal after the ceremony, with two plates, two bowls and two cups for every guest.',
  prasad:
    'A small plate and two bowls let you serve separate portions of laddus, fruit and payasam.',
  'travel-3ct':
    'Keep rice and two sides separate with a divided tray for each traveller.',
  'travel-circular':
    'A full plate for the meal and a separate bowl for a side dish on a family road trip.',
  family:
    'Six matching settings with dinner plates, bowls, ripple cups and wooden cutlery for a shared meal.',
};

const shelf = ['tray', 'plate', 'bowl', 'cup', 'cutlery', 'napkin'];
const materialOrder = ['Areca palm leaf', 'Sugarcane', 'Paper', 'Wood'];

function pieceName(item: ComputedPackageItem) {
  const size = /\d+\s*(?:inch|ml)/i.exec(item.sizeLabel)?.[0] ?? '';
  switch (item.category) {
    case 'tray':
      return size + ' meal tray';
    case 'cutlery':
      return /-FRK-/.test(item.sku) ? 'fork' : 'spoon';
    case 'napkin':
      return /PKT/.test(item.sku) ? 'pocket tissues' : 'table napkins';
    default:
      return (size + ' ' + item.category).trim();
  }
}

function partsOf(items: ComputedPackageItem[], db: DatabaseState) {
  const parts = new Map<string, string[]>();
  for (const item of [...items].sort(
    (a, b) => shelf.indexOf(a.category) - shelf.indexOf(b.category),
  )) {
    if (item.isLiner) continue;
    const slug = db.materials.find((m) => m.id === item.materialId)?.slug;
    const material = shopMaterial(slug);
    parts.set(material, [...(parts.get(material) ?? []), pieceName(item)]);
  }
  const place = (name: string) =>
    materialOrder.includes(name) ? materialOrder.indexOf(name) : materialOrder.length;
  return [...parts]
    .map(([material, pieces]) => ({ material, pieces }))
    .sort((a, b) => place(a.material) - place(b.material));
}

/** Published packs in catalog order, read from the live pack contents. */
export function catalogPacks(db: DatabaseState): CatalogPack[] {
  const packs = new Map<string, CatalogPack>();
  for (const pkg of db.packages) {
    if (pkg.publishStatus !== 'published') continue;
    for (const variant of pkg.variants) {
      if (!variant.active) continue;
      const travel = pkg.occasionSlug === 'travel';
      const style = travel
        ? travelStyle(variant.edition)
        : packEdition(variant.edition);
      const existing = packs.get(pkg.id + style);
      if (existing) {
        existing.guests.push(variant.servesCount);
        existing.guests.sort((a, b) => a - b);
        continue;
      }
      const items = computePackageBreakdown(db, variant, 1).items;
      const view = packView(pkg.occasionSlug, variant.edition) || pkg.slug;
      const uses = (id: string) => items.some((item) => item.materialId === id);
      packs.set(pkg.id + style, {
        key: view,
        occasion: pkg.occasionSlug,
        name: packName(pkg.name, variant.edition),
        style: travel ? style : '',
        href: '/pack/' + pkg.slug + '?variant=' + encodeURIComponent(variant.sku),
        picture:
          deliveryBox(variant.id)?.replace('/brand/boxes/', '/images/catalog/rows/') ||
          packPoster(pkg.occasionSlug, variant.edition) ||
          pkg.studioImage,
        text: text[view] || descriptions[pkg.occasionSlug] || pkg.description,
        made: [
          ...(uses('mat-areca') ? (['areca'] as const) : []),
          ...(uses('mat-bagasse') ? (['sugarcane'] as const) : []),
        ],
        parts: partsOf(items, db),
        guests: [variant.servesCount],
      });
    }
  }
  const place = (key: string) => (pages.includes(key) ? pages.indexOf(key) : pages.length);
  return [...packs.values()].sort((a, b) => place(a.key) - place(b.key));
}
