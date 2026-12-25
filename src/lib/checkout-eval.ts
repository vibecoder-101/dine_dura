import { z } from 'zod';
import {
  calculateGst,
  computeCouponDiscount,
  computePackageBreakdown,
  getAvailableStock,
  lookupPincode,
} from './domain';
import { packName } from './catalogNames';
import { DatabaseState } from './types';

export const cartItemSchema = z.object({
  lineType: z.enum(['package', 'addon']),
  packageVariantId: z.string().optional(),
  productVariantId: z.string().optional(),
  quantity: z.number().int().min(1).max(200),
});

export const validateCheckoutSchema = z.object({
  items: z.array(cartItemSchema).min(1).max(100),
  pincode: z.string(),
  couponCode: z.string().optional(),
});

export function evaluateCart(
  db: DatabaseState,
  items: z.infer<typeof cartItemSchema>[],
  pincode: string,
  couponCode?: string,
) {
  const errors: string[] = [];
  const skuDemand = new Map<string, number>();
  const resolvedLines: Array<{
    lineType: 'package' | 'addon';
    sku: string;
    name: string;
    variantLabel: string;
    servesCount?: number;
    packageTemplateId?: string;
    packageVariantId?: string;
    productVariantId?: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
    components: Array<{
      productVariantId: string;
      sku: string;
      nameSnapshot: string;
      materialSnapshot: string;
      sizeSnapshot: string;
      quantitySnapshot: number;
      isLiner: boolean;
    }>;
  }> = [];

  for (const item of items) {
    if (item.lineType === 'package' && item.packageVariantId) {
      let variant;
      let parent;
      for (const p of db.packages) {
        const f = p.variants.find(
          (v) => v.id === item.packageVariantId && v.active,
        );
        if (f) {
          variant = f;
          parent = p;
          break;
        }
      }
      if (!variant || !parent || parent.publishStatus !== 'published') {
        errors.push(
          `Package variant "${item.packageVariantId}" is unavailable.`,
        );
        continue;
      }
      const breakdown = computePackageBreakdown(db, variant, item.quantity);
      if (
        breakdown.missingSkus.length ||
        breakdown.items.some(
          (c) => !db.products.find((p) => p.id === c.productVariantId)?.active,
        )
      ) {
        errors.push('One or more package components are unavailable.');
        continue;
      }
      if (!breakdown.hasMandatoryLiner) {
        errors.push(
          `Package "${parent.name} — ${variant.label}" is missing a mandatory dustbin liner.`,
        );
      }
      for (const c of breakdown.items) {
        skuDemand.set(
          c.productVariantId,
          (skuDemand.get(c.productVariantId) ?? 0) + c.totalQuantity,
        );
      }
      resolvedLines.push({
        lineType: 'package',
        packageTemplateId: parent.id,
        packageVariantId: variant.id,
        sku: variant.sku,
        name: packName(parent.name, variant.edition),
        variantLabel: variant.label.replace(/Mixed Edition/i, 'Eco Fusion'),
        servesCount: variant.servesCount * item.quantity,
        quantity: item.quantity,
        unitPrice: variant.basePrice,
        lineTotal: variant.basePrice * item.quantity,
        components: breakdown.items.map((c) => ({
          productVariantId: c.productVariantId,
          sku: c.sku,
          nameSnapshot: c.name,
          materialSnapshot: c.materialName,
          sizeSnapshot: c.sizeLabel,
          quantitySnapshot: c.totalQuantity,
          isLiner: c.isLiner,
        })),
      });
    } else if (item.lineType === 'addon' && item.productVariantId) {
      const prod = db.products.find(
        (p) => p.id === item.productVariantId && p.active,
      );
      if (!prod) {
        errors.push(
          `Add-on product "${item.productVariantId}" is unavailable.`,
        );
        continue;
      }
      const mat = db.materials.find((m) => m.id === prod.materialId);
      skuDemand.set(prod.id, (skuDemand.get(prod.id) ?? 0) + item.quantity);
      resolvedLines.push({
        lineType: 'addon',
        productVariantId: prod.id,
        sku: prod.sku,
        name: prod.name,
        variantLabel: prod.sizeLabel,
        quantity: item.quantity,
        unitPrice: prod.unitPrice,
        lineTotal: prod.unitPrice * item.quantity,
        components: [
          {
            productVariantId: prod.id,
            sku: prod.sku,
            nameSnapshot: prod.name,
            materialSnapshot: mat?.name || 'Material TBD',
            sizeSnapshot: prod.sizeLabel,
            quantitySnapshot: item.quantity,
            isLiner: prod.category === 'dustbin-liner',
          },
        ],
      });
    } else {
      errors.push('Invalid cart item payload.');
    }
  }

  for (const [prodId, needed] of skuDemand.entries()) {
    const prod = db.products.find((p) => p.id === prodId);
    if (!prod) {
      errors.push(`Component SKU "${prodId}" not found.`);
      continue;
    }
    const available = getAvailableStock(prod);
    if (available < needed) {
      errors.push(
        `Insufficient stock for ${prod.name}${prod.category === 'dustbin-liner' ? ' (mandatory liner)' : ''}: needed ${needed}, available ${available}.`,
      );
    }
  }

  const delivery = lookupPincode(pincode);
  if (!delivery.serviceable) {
    errors.push(delivery.message);
  }

  const subtotal = resolvedLines.reduce((sum, l) => sum + l.lineTotal, 0);
  const coupon = computeCouponDiscount(subtotal, couponCode);
  if (!coupon.valid && couponCode?.trim()) {
    errors.push(coupon.message || 'Invalid coupon.');
  }

  const taxable = Math.max(0, subtotal - coupon.discount);
  const gstAmount = calculateGst(taxable);
  const shippingFee =
    delivery.serviceable && delivery.zone
      ? subtotal >= delivery.zone.freeShippingAbove
        ? 0
        : delivery.zone.shippingFee
      : 0;
  const totalAmount = taxable + gstAmount + shippingFee;

  return {
    valid: errors.length === 0,
    errors,
    skuDemand,
    resolvedLines,
    delivery,
    coupon,
    pricing: {
      subtotal,
      discountAmount: coupon.discount,
      couponCode: coupon.code,
      gstAmount,
      shippingFee,
      totalAmount,
    },
  };
}
