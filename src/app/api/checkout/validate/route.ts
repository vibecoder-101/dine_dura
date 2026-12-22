import { NextRequest, NextResponse } from 'next/server';
import { evaluateCart, validateCheckoutSchema } from '@/lib/checkout-eval';
import { readDb } from '@/lib/store';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = validateCheckoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid checkout validation payload' }, { status: 400 });
    }
    const db = readDb();
    const result = evaluateCart(db, parsed.data.items, parsed.data.pincode, parsed.data.couponCode);
    return NextResponse.json({
      valid: result.valid,
      errors: result.errors,
      delivery: result.delivery,
      lines: result.resolvedLines,
      pricing: result.pricing,
      couponMessage: result.coupon.message || result.coupon.description,
    });
  } catch {
    return NextResponse.json({ error: 'Malformed JSON' }, { status: 400 });
  }
}
