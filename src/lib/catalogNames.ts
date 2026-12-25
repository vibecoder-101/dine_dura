/**
 * One set of names for the shop, matching the printed product catalog.
 *
 * Names in the database were written at different times ("Dustbin Liner",
 * "Waste Disposal Bag"). Only exact matches are replaced, so a name saved in
 * the admin console is always shown as written. Stored orders, box stickers and
 * the admin console keep the original database names.
 */
const names: Record<string, string> = {
  '7" Sugarcane Bagasse Snack Plate': 'Sugarcane plate, 7 inch',
  '10" Sugarcane Bagasse Plate': 'Sugarcane plate, 10 inch',
  '11" Sugarcane Bagasse Dinner Plate': 'Sugarcane plate, 11 inch',
  '8" Areca Palm-Leaf Snack Plate': 'Areca palm leaf plate, 8 inch',
  '10" Areca Palm-Leaf Plate': 'Areca palm leaf plate, 10 inch',
  '12" Areca Palm-Leaf Dinner Plate': 'Areca palm leaf plate, 12 inch',
  '10" 3-Compartment Bagasse Meal Tray': 'Sugarcane meal tray, 10 inch',
  '180ml Sugarcane Bagasse Bowl': 'Sugarcane bowl, 180 ml',
  '4" Areca Palm-Leaf Bowl': 'Areca palm leaf bowl, 4 inch',
  '210ml Kraft Ripple Paper Cup': 'Ripple paper cup, 210 ml',
  '150ml Double-Wall Kraft Paper Cup': 'Double-wall paper cup, 150 ml',
  '140mm Wooden Spoon': 'Wooden spoon, 140 mm',
  '140mm Wooden Fork': 'Wooden fork, 140 mm',
  'Eco Paper Spoon': 'Paper spoon',
  'Eco Paper Fork': 'Paper fork',
  'Soft Table Napkins (2-Ply)': 'Table napkin, 2-ply',
  'Pocket Tissue Napkins (15 Sheets)': 'Pocket tissues, 15 sheets',
  'Napkins (1 Pocket Tissue Pack)': 'Pocket tissue sheets',
  'Napkins (4 sheets)': 'Pocket tissue sheets',
  'Waste Disposal Bag — Medium (19×21")': 'Waste bag, medium',
  'Waste Disposal Bag — Large (24×32")': 'Waste bag, large',
  'Waste Disposal Bag (Medium)': 'Waste bag, medium',
  'Waste Disposal Bag (Large)': 'Waste bag, large',
  'Waste Disposal Bags (Large)': 'Waste bag, large',
  'Waste Disposal Bag (Dustbin Liner)': 'Waste bag',

  'DD Travel Pack': 'Travel Pack',
  'DD Prasad Pack': 'Prasad Pack',
  'DD Pooja Pack': 'Pooja Pack',
  'DD Snacks Pack': 'Snacks Party Pack',
  'DD Meal Pack': 'Meal Party Pack',
  'DD Solo Meal Pack': 'Solo Pack',
  'DD Family Gathering Pack': 'Family Pack',
  'DD Function & Event Pack': 'Function Pack',
};

export function shopName(name: string) {
  return names[name] ?? name;
}

/** "Classic Bagasse — 15 Persons" becomes "Classic, 15 guests". */
export function shopLabel(label: string) {
  return label
    .replace(/Classic Bagasse/i, 'Classic')
    .replace(/Elite Areca/i, 'Elite')
    .replace(/Mixed Edition|Eco Fusion/i, 'Mixed')
    .replace(/3CT Meal Tray/i, 'meal tray')
    .replace(/Circular Plate & Bowl/i, 'round plate and bowl')
    .replace(/Single Meal Set/i, 'one meal set')
    .replace(/Complete Dinner Set/i, 'dinner set')
    .replace(/\b1 Persons?\b/i, '1 guest')
    .replace(/\bPersons?\b/i, 'guests')
    .replace(/(\d+) \/ (\d+)/, '$1 or $2')
    .replace(/ — /g, ', ');
}

const materials: Record<string, string> = {
  'sugarcane-bagasse': 'Sugarcane',
  'areca-palm-leaf': 'Areca palm leaf',
  'paperboard-cups': 'Paper',
  'paper-napkins': 'Paper',
  'wooden-cutlery': 'Wood',
  'dustbin-liner': 'Waste bag',
};

export function shopMaterial(slug?: string, fallback = 'Other') {
  return (slug && materials[slug]) || fallback;
}

/** Says which tableware materials a pack's styles use, from their contents. */
export function packMaterials(
  styles: { breakdown: { materialId: string }[] }[],
) {
  const sets = styles.map((style) =>
    [
      ['mat-bagasse', 'Sugarcane'],
      ['mat-areca', 'Areca'],
    ]
      .filter(([id]) => style.breakdown.some((item) => item.materialId === id))
      .map(([, name]) => name),
  );
  const all = ['Sugarcane', 'Areca'].filter((name) =>
    sets.some((set) => set.includes(name)),
  );
  if (all.length < 2) return all[0] || '';
  if (sets.every((set) => set.length === 2)) return 'Sugarcane and areca';
  return sets.some((set) => set.length === 2)
    ? 'Sugarcane, areca or both'
    : 'Sugarcane or areca';
}

/**
 * Pocket tissues are stocked and priced per sheet, but sold in packs of 15.
 * The cart keeps the sheet count, because orders and stock are checked in sheets.
 */
export function soldInPacksOf(productVariantId?: string) {
  return productVariantId === 'sku-nap-pkt15' ? 15 : 1;
}

/** How many stock units one step in the cart adds. Part packs count singly. */
export function cartUnit(line: { productVariantId?: string; quantity: number }) {
  const pack = soldInPacksOf(line.productVariantId);
  return line.quantity % pack ? 1 : pack;
}
