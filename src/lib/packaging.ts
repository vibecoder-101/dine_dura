// Each printed box lists the contents of one specific edition.
export function deliveryBox(variantId?: string) {
  return variantId === 'var-travel-4-3ct'
    ? '/brand/travel-pack.jpg'
    : undefined;
}
