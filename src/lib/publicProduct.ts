import type { ProductVariant } from './types';

/** Product details that are safe to send to the browser. */
export type PublicProduct = Omit<ProductVariant, 'costPrice'>;

export function publicProduct(product: ProductVariant): PublicProduct {
  const shared: Partial<ProductVariant> = { ...product };
  delete shared.costPrice;
  return shared as PublicProduct;
}
