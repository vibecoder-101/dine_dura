import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  calculateGst,
  computeCouponDiscount,
  computePackageBreakdown,
  lookupPincode,
} from '@/lib/domain';
import { readDb } from '@/lib/store';

const quoteSchema = z.object({
  packageVariantId: z.string(),
  packCount: z.number().int().min(1).max(100),
  pincode: z.string().optional(),
  couponCode: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = quoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid quote request', details: parsed.error.flatten() }, { status: 400 });
    }

    const db = await readDb();
    let variant;
    let parentPkg;
    for (const p of db.packages) {
      const found = p.variants.find((v) => v.id === parsed.data.packageVariantId && v.active);
      if (found) {
        variant = found;
        parentPkg = p;
        break;
      }
    }

    if (!variant || !parentPkg || parentPkg.publishStatus !== 'published') {
      return NextResponse.json({ error: 'Package variant not found or unavailable' }, { status: 404 });
    }

    const breakdown = computePackageBreakdown(db, variant, parsed.data.packCount);
    const stockSufficient = breakdown.maxAvailablePacks >= parsed.data.packCount;

    const packageSubtotal = variant.basePrice * parsed.data.packCount;
    const subtotal = packageSubtotal;

    const coupon = computeCouponDiscount(subtotal, parsed.data.couponCode);
    const taxable = Math.max(0, subtotal - coupon.discount);
    const gstAmount = calculateGst(taxable);

    let shippingFee = 0;
    let deliveryInfo = undefined;
    if (parsed.data.pincode) {
      deliveryInfo = lookupPincode(parsed.data.pincode);
      if (deliveryInfo.serviceable && deliveryInfo.zone) {
        shippingFee =
          subtotal >= deliveryInfo.zone.freeShippingAbove ? 0 : deliveryInfo.zone.shippingFee;
      }
    }

    return NextResponse.json({
      packageVariantId: variant.id,
      packCount: parsed.data.packCount,
      stockSufficient,
      maxAvailablePacks: breakdown.maxAvailablePacks,
      limitingComponent: breakdown.limitingComponent,
      hasMandatoryLiner: breakdown.hasMandatoryLiner,
      linerCountTotal: breakdown.linerCountTotal,
      scaledItems: breakdown.items,
      pricing: {
        packageSubtotal,
        subtotal,
        discount: coupon.discount,
        couponCode: coupon.code,
        couponMessage: coupon.message,
        gstAmount,
        shippingFee,
        total: taxable + gstAmount + shippingFee,
      },
      delivery: deliveryInfo,
    });
  } catch {
    return NextResponse.json({ error: 'Malformed JSON body' }, { status: 400 });
  }
}
