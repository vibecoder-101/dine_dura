import { COUPONS, PINCODE_ZONES } from './seed-data';
import {
  ComputedPackageItem,
  DatabaseState,
  Material,
  PackageItem,
  PackageTemplate,
  PackageVariant,
  PincodeZone,
  ProductVariant,
} from './types';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function lookupPincode(pincode: string): {
  serviceable: boolean;
  pincode: string;
  zone?: PincodeZone;
  message: string;
} {
  const clean = pincode.trim();
  if (!/^\d{6}$/.test(clean)) {
    return { serviceable: false, pincode: clean, message: 'Please enter a valid 6-digit Indian pincode.' };
  }
  const match =
    PINCODE_ZONES.find((z) => clean.startsWith(z.prefix) && z.prefix.length === 3) ||
    PINCODE_ZONES.find((z) => clean.startsWith(z.prefix) && z.prefix.length === 2);

  if (!match || !match.serviceable) {
    return {
      serviceable: false,
      pincode: clean,
      message: `Delivery to ${clean} is not yet serviceable. Try Hyderabad (500033), Bengaluru (560001), Chennai (600001), Mumbai (400001), Pune (411001), or Delhi (110001).`,
    };
  }
  return {
    serviceable: true,
    pincode: clean,
    zone: match,
    message: `Delivering to ${match.city}, ${match.state} in ${match.estimatedDays}. Free shipping above ${formatINR(match.freeShippingAbove)}.`,
  };
}

export function getAvailableStock(product: ProductVariant): number {
  return Math.max(0, product.stock - product.reservedStock);
}

export function computePackageBreakdown(
  db: DatabaseState,
  variant: PackageVariant,
  packCount = 1
): {
  items: ComputedPackageItem[];
  maxAvailablePacks: number;
  limitingComponent?: ComputedPackageItem;
  hasMandatoryLiner: boolean;
  linerCountTotal: number;
  missingSkus: string[];
} {
  const productMap = new Map<string, ProductVariant>(db.products.map((p) => [p.id, p]));
  const materialMap = new Map<string, Material>(db.materials.map((m) => [m.id, m]));

  const sorted = [...variant.items].sort((a, b) => a.sortOrder - b.sortOrder);
  const items: ComputedPackageItem[] = [];
  const missingSkus: string[] = [];

  for (const line of sorted) {
    const prod = productMap.get(line.productVariantId);
    if (!prod) {
      missingSkus.push(line.productVariantId);
      continue;
    }
    const mat = materialMap.get(prod.materialId);
    const availableStock = getAvailableStock(prod);
    const maxPacksBySku = line.quantity > 0 ? Math.floor(availableStock / line.quantity) : 0;

    items.push({
      productVariantId: prod.id,
      sku: prod.sku,
      name: line.displayLabel || prod.name,
      category: prod.category,
      sizeLabel: prod.sizeLabel,
      materialId: prod.materialId,
      materialName: mat?.name || 'Material TBD',
      materialStatus: mat?.verificationStatus || 'pending_review',
      quantityPerPack: line.quantity,
      totalQuantity: line.quantity * Math.max(1, packCount),
      mandatory: line.mandatory,
      isLiner: prod.category === 'dustbin-liner',
      unitPrice: prod.unitPrice,
      availableStock,
      maxPacksBySku,
      verifiedClaims: prod.verifiedClaims,
      realImage: prod.realImage,
    });
  }

  let maxAvailablePacks = items.length > 0 ? Infinity : 0;
  let limitingComponent: ComputedPackageItem | undefined;
  for (const item of items) {
    if (item.maxPacksBySku < maxAvailablePacks) {
      maxAvailablePacks = item.maxPacksBySku;
      limitingComponent = item;
    }
  }
  if (!Number.isFinite(maxAvailablePacks)) maxAvailablePacks = 0;

  const linerItems = items.filter((i) => i.isLiner && i.mandatory);
  const linerCountTotal = linerItems.reduce((sum, l) => sum + l.totalQuantity, 0);

  return {
    items,
    maxAvailablePacks,
    limitingComponent,
    hasMandatoryLiner: linerItems.length > 0,
    linerCountTotal,
    missingSkus,
  };
}

export function validatePackageForPublishing(
  db: DatabaseState,
  pkg: PackageTemplate
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!pkg.name.trim()) errors.push('Package name is required.');
  if (!pkg.variants.length) errors.push('At least one package size/variant is required.');

  const productMap = new Map(db.products.map((p) => [p.id, p]));

  for (const v of pkg.variants) {
    if (!v.active) continue;
    if (!v.items.length) {
      errors.push(`Variant "${v.label}" must contain at least one SKU item.`);
      continue;
    }
    if (v.basePrice <= 0) {
      errors.push(`Variant "${v.label}" must have a positive selling price.`);
    }
    let hasLiner = false;
    for (const item of v.items) {
      if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
        errors.push(`Variant "${v.label}" has invalid quantity for ${item.productVariantId}.`);
      }
      const prod = productMap.get(item.productVariantId);
      if (!prod || !prod.active) {
        errors.push(`Variant "${v.label}" references inactive or unknown SKU "${item.productVariantId}".`);
      } else if (prod.category === 'dustbin-liner' && item.mandatory) {
        hasLiner = true;
      }
    }
    if (!hasLiner) {
      errors.push(
        `Cannot publish "${pkg.name} — ${v.label}" without a mandatory Dustbin Liner (Waste Disposal Bag) line item.`
      );
    }
  }
  return { valid: errors.length === 0, errors };
}

export function computeCouponDiscount(
  subtotal: number,
  couponCode?: string
): { valid: boolean; code?: string; discount: number; description?: string; message?: string } {
  const clean = couponCode?.trim().toUpperCase();
  if (!clean) return { valid: true, discount: 0 };
  const coupon = COUPONS[clean];
  if (!coupon) {
    return { valid: false, discount: 0, message: `Coupon "${clean}" is invalid. Try ECO10 or DINEDURA100.` };
  }
  if (subtotal < coupon.minOrder) {
    return {
      valid: false,
      discount: 0,
      message: `${clean} requires a minimum order of ${formatINR(coupon.minOrder)}.`,
    };
  }
  const discount =
    coupon.discountType === 'percent'
      ? Math.round((subtotal * coupon.value) / 100)
      : coupon.value;
  return { valid: true, code: clean, discount: Math.min(discount, subtotal), description: coupon.description };
}

export function calculateGst(taxableAmount: number, rate = 0.12): number {
  return Math.round(taxableAmount * rate);
}

export function summarizeContents(db: DatabaseState, variant: PackageVariant): string {
  const breakdown = computePackageBreakdown(db, variant, 1);
  const shortParts = breakdown.items.map((item) => {
    const label = item.isLiner
      ? `${item.quantityPerPack} dustbin liner${item.quantityPerPack > 1 ? 's' : ''}`
      : `${item.quantityPerPack} ${item.name
          .replace(/Sugarcane Bagasse /i, '')
          .replace(/Areca Palm-Leaf /i, 'Areca ')
          .replace(/Pocket Tissue /i, '')
          .replace(/\(15 Sheets\)/i, '')
          .replace(/140mm Wooden /i, '')
          .trim()}`;
    return label;
  });
  return shortParts.slice(0, 4).join(', ') + (shortParts.length > 4 ? ` + ${shortParts.length - 4} more incl. liner` : '');
}
