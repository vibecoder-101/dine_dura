import { packEdition, packName, shopName, travelStyle } from './catalogNames';
import { computePackageBreakdown } from './domain';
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
  alt: string;
  text: string;
  /** What the plates, trays and bowls are made with. */
  made: TablewareMaterial[];
  sizes: { guests: number; items: ComputedPackageItem[] }[];
};

/** Reading order in both editions. */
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

const scenes: Record<string, [description: string, alt: string]> = {
  'meal-classic': [
    'Pass the pakoras first, then serve pulao on the dinner plate with a bowl of raita alongside.',
    'A garden birthday lunch with the Classic box, pulao, pakoras and raita on white tableware.',
  ],
  'meal-mixed': [
    'Set out pulihora on a palm leaf plate. A white side plate and bowl keep the pesarattu and chutney together.',
    'Guests at a Telugu engagement lunch with the Eco Fusion box and a palm plate of pulihora.',
  ],
  'meal-elite': [
    'The grain of the palm runs through the whole setting, from the dinner plate to the little bowl for a laddu.',
    'A veranda lunch with the Elite box, cashew rice, garelu and a laddu in palm leaf tableware.',
  ],
  function: [
    'For a wedding lunch, give each guest a dinner plate, a side plate for bobbatlu and a bowl for payasam.',
    'The Function Pack at a wedding lunch with rice, pappu, bobbatlu and payasam.',
  ],
  'snacks-classic': [
    'Start with samosas and mango juice. When the candles go out, everyone has a fresh plate for cake.',
    'Children sharing birthday cake beside the Classic Snacks box, samosas and cups of mango juice.',
  ],
  'snacks-elite': [
    'Serve pakodi and sandwiches with chai, then bring out the smaller palm leaf plates for sweets.',
    'Friends enjoying afternoon tea with the Elite Snacks box and filled areca plates.',
  ],
  pooja: [
    'After the pooja, serve pulihora and garelu on separate plates, with a bowl each for boorelu and paramannam.',
    'A Telugu family sharing a meal after a pooja, with the Pooja Pack beside the filled plates and bowls.',
  ],
  prasad: [
    'Pass a small plate of pulihora to each devotee. Two bowls keep the laddus and paramannam separate.',
    'Sharing prasadam beside the Prasad Pack in a flower-decorated temple mandapam.',
  ],
  'travel-3ct': [
    'One tray rests on each lap. The three compartments keep lemon rice, potato fry and tomato chutney apart.',
    'A family stopping in the hills with the Travel Pack and four filled compartment trays.',
  ],
  'travel-circular': [
    'Find a shady spot for lunch. Each traveller gets a round plate for chapatis and a bowl for chana masala.',
    'Lakeside picnic with the round plate Travel Pack, chapatis and chana masala.',
  ],
  family: [
    'When three generations sit down together, there’s a dinner plate, bowl and cup for each of the six places.',
    'A family of six eating rice and pappu at home with the Family Pack on the table.',
  ],
};

export const gathering = (key: string) => '/images/catalog/gatherings/' + key + '.jpg';

/** Compact printed list. Sizes and materials come from the live pack. */
export function materialsOf(pack: CatalogPack) {
  const groups = new Map<string, Set<string>>();
  for (const { items } of pack.sizes) {
    for (const item of items) {
      if (item.isLiner) continue;
      const size = /\d+\s*(?:inch|ml)/i.exec(item.sizeLabel)?.[0];
      const material = {
        'mat-areca': 'Areca palm leaf', 'mat-bagasse': 'Sugarcane',
        'mat-paper': 'Paper', 'mat-tissue': 'Paper', 'mat-wood': 'Wood',
      }[item.materialId] ?? item.materialName;
      let piece = shopName(item.name);
      if (size) piece = size + ' ' + (item.category === 'tray' ? 'meal tray' : item.category);
      if (item.category === 'cutlery') piece = item.sku.includes('-FRK-') ? 'fork' : 'spoon';
      if (item.category === 'napkin') piece = item.sku.includes('PKT') ? 'pocket tissues' : 'table napkins';
      if (!groups.has(material)) groups.set(material, new Set());
      groups.get(material)!.add(piece);
    }
  }
  return Array.from(groups, ([label, pieces]) => ({ label, pieces: [...pieces] }));
}

/** Match each quantity to its SKU even if sizes have different contents. */
export function contentsOf(pack: CatalogPack) {
  const pieces = new Map(pack.sizes.flatMap(size =>
    size.items.map(item => [item.sku, item] as const)
  ));
  return Array.from(pieces.values(), item => ({
    sku: item.sku,
    name: item.sku === 'DD-NAP-PKT15' ? 'Pocket tissues (sheets)' : shopName(item.name),
    counts: pack.sizes.map(size =>
      size.items.find(piece => piece.sku === item.sku)?.quantityPerPack ?? '\u2013'
    ),
  }));
}

/** Published packs in catalog order, read from the live pack contents. */
export function catalogPacks(db: DatabaseState, sugarcaneOnly = false): CatalogPack[] {
  const packs = new Map<string, CatalogPack>();
  for (const pkg of db.packages) {
    if (pkg.publishStatus !== 'published') continue;
    for (const variant of [...pkg.variants].sort((a, b) => a.servesCount - b.servesCount)) {
      if (!variant.active) continue;
      const travel = pkg.occasionSlug === 'travel';
      const style = travel
        ? travelStyle(variant.edition)
        : packEdition(variant.edition);
      const existing = packs.get(pkg.id + style);
      const items = computePackageBreakdown(db, variant, 1).items;
      const uses = (id: string) => items.some((item) => item.materialId === id);
      if (sugarcaneOnly && !uses('mat-bagasse')) continue;
      const size = { guests: variant.servesCount, items };
      if (existing) {
        existing.sizes.push(size);
        continue;
      }
      const view = packView(pkg.occasionSlug, variant.edition) || pkg.slug;
      packs.set(pkg.id + style, {
        key: view,
        occasion: pkg.occasionSlug,
        name: packName(pkg.name, variant.edition),
        style: travel ? style : '',
        href: '/pack/' + pkg.slug + '?variant=' + encodeURIComponent(variant.sku),
        picture: scenes[view]
          ? gathering(view)
          : packPoster(pkg.occasionSlug, variant.edition) || pkg.studioImage,
        alt: scenes[view]?.[1] || pkg.name,
        text: scenes[view]?.[0] || descriptions[pkg.occasionSlug] || pkg.description,
        made: [
          ...(uses('mat-areca') ? (['areca'] as const) : []),
          ...(uses('mat-bagasse') ? (['sugarcane'] as const) : []),
        ],
        sizes: [size],
      });
    }
  }
  const place = (key: string) => (pages.includes(key) ? pages.indexOf(key) : pages.length);
  return [...packs.values()].sort((a, b) => place(a.key) - place(b.key));
}
