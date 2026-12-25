const pieces = new Set([
  'ARE-12-PLT',
  'CUP-210-RIP',
  'BAG-10-PLT',
  'ARE-4-BWL',
  'BAG-10-3CT',
  'BAG-11-PLT',
  'BAG-7-PLT',
  'BAG-180-BWL',
  'ARE-8-PLT',
  'CUP-150-DW',
  'NAP-TBL',
  'ARE-10-PLT',
  'CUT-FRK-140',
  'CUT-SPN-140',
  'CUT-FRK-PAP',
  'CUT-SPN-PAP',
]);
/** Every catalogue picture uses the same plain background. */
const CATALOG = '/images/catalog/';
export function studioPiece(sku: string) {
  const code = sku.replace(/^DD-/, '');
  if (code === 'LIN-MED' || code === 'LIN-LRG') return CATALOG + 'waste-bag.svg';
  if (code === 'NAP-PKT15') return CATALOG + 'pocket-tissues.svg';
  return pieces.has(code) ? CATALOG + code + '.webp' : undefined;
}
/** One guest's place setting from a pack. */
export function settingImage(view: string) {
  return CATALOG + 'pack-' + view + '.webp';
}
export function packView(occasion: string, edition = '') {
  const style = edition.toLowerCase();
  switch (occasion) {
    case 'travel':
      return style.startsWith('circular') ? 'travel-circular' : 'travel-3ct';
    case 'meal':
    case 'snacks':
      return (
        occasion +
        '-' +
        (style === 'elite'
          ? 'elite'
          : style === 'mixed' || style.includes('fusion')
            ? 'mixed'
            : 'classic')
      );
    case 'individual':
    case 'family':
    case 'function':
    case 'prasad':
    case 'pooja':
      return occasion;
    default:
      return undefined;
  }
}
/** Grouped tableware poster for the selected edition, shared across guest counts. */
export function packPoster(occasion: string, edition?: string) {
  const view = packView(occasion, edition);
  return view ? '/images/packs/' + view + '.webp' : undefined;
}

export const packOccasions: Record<string, string> = {
  meal: 'Meal Party',
  function: 'Function',
  snacks: 'Snacks Party',
  pooja: 'Pooja',
  prasad: 'Prasad',
  travel: 'Travel',
  individual: 'Solo',
  family: 'Family',
};

/** One place setting, excluding shared napkins and waste bags. */
export function guestSetting(variant: {
  servesCount: number;
  breakdown: { category: string; sku: string; quantityPerPack: number }[];
}) {
  const counts = new Map<string, number>();
  for (const item of variant.breakdown) {
    const count = item.quantityPerPack / variant.servesCount;
    if (!Number.isInteger(count) || count < 1) continue;
    let name = item.category;
    if (name === 'cutlery') {
      if (item.sku.includes('FRK')) name = 'fork';
      else if (item.sku.includes('SPN')) name = 'spoon';
      else continue;
    } else if (name === 'tray') name = 'meal tray';
    else if (!['plate', 'cup', 'bowl'].includes(name)) continue;
    counts.set(name, (counts.get(name) ?? 0) + count);
  }
  return Array.from(counts, ([name, count]) =>
    count + ' ' + name + (count === 1 ? '' : 's')
  ).join(', ');
}

export const descriptions: Record<string, string> = {
  travel:
    'Four place settings for the road, with sugarcane tableware, wooden cutlery and tissues for easy clean-up.',
  meal: 'Serve the main course, sides and drinks together. Choose a set of sugarcane, areca palm leaf or a mix of both.',
  snacks:
    'A pair of plates for savouries and sweets, with cups for tea and cutlery for each guest.',
  prasad:
    'Small plates, bowls and cups for sharing offerings with your guests.',
  pooja:
    'A coordinated set of palm leaf and sugarcane tableware for serving food and drinks after the ceremony.',
  individual: 'One place setting for a meal away from home.',
  family: 'A dinner setting for six, ready for a shared meal.',
  function: 'Matching place settings for a gathering of fifty.',
};
