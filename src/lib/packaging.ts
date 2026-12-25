// Retail box + foreground tableware hero photographs per package edition.
export function deliveryBox(variantId?: string) {
  if (!variantId) return undefined;

  // Travel Pack
  if (variantId === 'var-travel-4-3ct')
    return '/brand/box-travel-3ct-4.webp';
  if (variantId === 'var-travel-4-cir')
    return '/brand/box-travel-circular-4.webp';

  // Prasad Pack (base edition box hero reused across guest counts)
  if (variantId.startsWith('var-prasad-'))
    return '/brand/box-prasad-25.webp';

  // Pooja Pack (base edition box hero reused across guest counts)
  if (variantId.startsWith('var-pooja-'))
    return '/brand/box-pooja-25.webp';

  // Snacks Party
  if (variantId.startsWith('var-snacks-cls-'))
    return '/brand/box-snacks-classic-15.webp';
  if (variantId.startsWith('var-snacks-elt-'))
    return '/brand/box-snacks-elite-15.webp';

  // Meal Party (Elite & Mixed box heroes pending image quota reset)
  if (variantId.startsWith('var-meal-cls-'))
    return '/brand/box-meal-classic-15.webp';

  return undefined;
}
