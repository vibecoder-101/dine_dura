/** Packs with a box picture. Made by Catalog/source/boxes/compose.py. */
const boxes = new Set([
  'travel-4-3ct',
  'travel-4-cir',
  'prasad-25',
  'prasad-50',
  'pooja-25',
  'pooja-50',
  'snacks-cls-15',
  'snacks-cls-25',
  'snacks-elt-15',
  'snacks-elt-25',
  'meal-cls-15',
  'meal-cls-25',
  'meal-mix-15',
  'meal-elt-15',
  'solo-1',
  'family-6',
  'func-50-cls',
]);

/** The printed box, labelled with the exact pack name, guests and contents. */
export function deliveryBox(variantId = '') {
  const id = variantId.replace(/^var-/, '');
  return boxes.has(id) ? '/brand/boxes/' + id + '.webp' : undefined;
}
