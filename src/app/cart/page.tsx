'use client';

import {deliveryBox} from '@/lib/packaging';
import Image from 'next/image';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Lock,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
  Tag,
  AlertCircle,
} from 'lucide-react';
import { useCart } from '@/components/CartContext';
import { cartUnit } from '@/lib/catalogNames';
import { formatINR } from '@/lib/domain';

interface ServerEval {
  valid: boolean;
  errors: string[];
  couponMessage?: string;
  pricing: {
    subtotal: number;
    discountAmount: number;
    couponCode?: string;
    gstAmount: number;
    shippingFee: number;
    totalAmount: number;
  };
  delivery: {
    serviceable: boolean;
    message: string;
  };
}

export default function CartPage() {
  const { items, pincode, setPincode, updateQuantity, removeItem } = useCart();
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [evalResult, setEvalResult] = useState<ServerEval | null>(null);

  useEffect(() => {
    if (items.length === 0) {
      setEvalResult(null);
      return;
    }
    const controller = new AbortController();
    fetch('/api/checkout/validate', {
      signal: controller.signal,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: items.map((i) => ({
          lineType: i.lineType,
          packageVariantId: i.packageVariantId,
          productVariantId: i.productVariantId,
          quantity: i.quantity,
        })),
        pincode,
        couponCode: appliedCoupon || undefined,
      }),
    })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((d) => setEvalResult(d))
      .catch(() => {});
    return () => controller.abort();
  }, [items, pincode, appliedCoupon]);

  // A missing pincode is not an error here: checkout asks for it as well.
  const needsPincode = pincode.length < 6;
  const cartErrors = (evalResult?.errors ?? []).filter(
    (err) => err !== evalResult?.delivery.message,
  );
  const canCheckout =
    !!evalResult &&
    cartErrors.length === 0 &&
    (needsPincode || evalResult.delivery.serviceable);

  if (items.length === 0) {
    return (
      <div className="bg-paper min-h-[70vh] flex items-center justify-center px-4">
        <div className="max-w-md w-full card p-10 text-center">
          <ShoppingCart className="w-10 h-10 text-leaf mx-auto mb-3" />
          <h1 className="title-section text-ink">Your cart is empty</h1>
          <p className="mt-2 text-sm text-muted">
            Choose a pack for your occasion. Each one comes with counted tableware and a waste bag.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              href="/packs"
              className="btn btn-primary"
            >
              Explore packages
            </Link>
            <Link href="/build-your-pack" className="link justify-center">
              Or build a custom event pack
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-paper min-h-screen py-10 pb-20">
      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16">
        <h1 className="title-page text-ink">Your order cart</h1>
        <p className="text-sm text-muted mt-1">
          Check your quantities and review the contents of each pack before checkout.
        </p>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Lines */}
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => {
              const isOpen = expanded[item.id] ?? item.lineType === 'package';
              const unit = cartUnit(item);
              return (
                <div key={item.id} className="card overflow-hidden">
                  <div className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                    <Image width={100} height={80} unoptimized
                      src={deliveryBox(item.packageVariantId)||item.image}
                      alt={item.name}
                      className="w-24 h-20 rounded-lg object-contain bg-paper border border-line shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="eyebrow">
                            {item.lineType === 'package' ? 'Pack' : 'Single piece'}
                          </span>
                          <h2 className="font-bold text-base text-ink">{item.slug?<Link className="hover:underline" href={(item.lineType==='package'?'/pack/':'/products/')+item.slug}>{item.name}</Link>:item.name}</h2>
                          <p className="text-sm text-muted">{item.variantLabel}</p>
                          {item.linerSummary && (
                            <span className="badge mt-1.5 bg-clay-tint text-clay">
                              <Trash2 className="w-3 h-3" /> {item.linerSummary}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="icon-btn -mr-2 -mt-2 text-muted hover:text-danger"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center rounded-full border border-line bg-white">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - unit)}
                            aria-label={`Remove one ${item.name}`}
                            className="icon-btn"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-7 text-center text-sm font-semibold tabular-nums">{item.quantity / unit}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + unit)}
                            aria-label={`Add one ${item.name}`}
                            className="icon-btn"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex items-center gap-4">
                          {item.componentsPreview && (
                            <button
                              type="button"
                              onClick={() => setExpanded((p) => ({ ...p, [item.id]: !isOpen }))}
                              className="link"
                            >
                              Package contents
                              {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            </button>
                          )}
                          <span className="text-lg font-bold text-ink">
                            {formatINR(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {item.componentsPreview && isOpen && (
                    <div className="bg-paper border-t border-line px-5 py-3.5">
                      <div className="text-xs font-bold uppercase tracking-wider text-muted mb-2">
                        What’s inside ({item.quantity} pack{item.quantity > 1 ? 's' : ''})
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm">
                        {item.componentsPreview.map((c, idx) => (
                          <div
                            key={idx}
                            className={`flex items-center justify-between px-3 py-1.5 rounded-lg ${
                              c.isLiner
                                ? 'bg-clay-tint text-clay font-semibold'
                                : 'bg-white text-ink'
                            }`}
                          >
                            <span className="inline-flex items-center gap-1.5 min-w-0">
                              {c.isLiner && <Lock className="w-3 h-3 shrink-0" />}
                              <span>
                                {c.name}
                                {c.isLiner && <span className="text-xs"> (included)</span>}
                              </span>
                            </span>
                            <span className="font-bold ml-2 shrink-0 whitespace-nowrap">× {c.qtyPerPack * item.quantity}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="lg:col-span-4 space-y-4">
            <div className="card p-6 space-y-4">
              <h2 className="title-card text-ink">Order summary</h2>

              <div>
                <label htmlFor="cart-pincode" className="field-label">
                  Delivery pincode
                </label>
                <input
                  id="cart-pincode"
                  type="text"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="6-digit pincode"
                  className="field mt-1.5 w-full"
                />
                <p role="status" className={`mt-1.5 text-sm ${needsPincode ? 'text-muted' : evalResult?.delivery.serviceable ? 'text-leaf' : 'text-clay'}`}>
                  {needsPincode
                    ? 'Enter your pincode to see the delivery charge and date.'
                    : evalResult?.delivery.message}
                </p>
              </div>

              <div>
                <label htmlFor="cart-coupon" className="field-label flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" /> Coupon code
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="cart-coupon"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="ECO10 or DINEDURA100"
                    className="field min-w-0 flex-1 uppercase placeholder:normal-case placeholder:text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setAppliedCoupon(couponInput)}
                    className="btn btn-outline"
                  >
                    Apply
                  </button>
                </div>
                {evalResult?.couponMessage && (
                  <p className="mt-1.5 text-sm text-leaf">{evalResult.couponMessage}</p>
                )}
              </div>

              {cartErrors.length > 0 && (
                <div className="rounded-md bg-clay-tint border border-clay-line p-3 text-sm text-clay space-y-1">
                  {cartErrors.map((err, i) => (
                    <div key={i} className="flex items-start gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{err}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-3 border-t border-line space-y-2 text-sm">
                <div className="flex justify-between text-muted">
                  <span>Subtotal</span>
                  <span>{formatINR(evalResult?.pricing.subtotal ?? 0)}</span>
                </div>
                {(evalResult?.pricing.discountAmount ?? 0) > 0 && (
                  <div className="flex justify-between text-leaf font-medium">
                    <span>Discount ({evalResult?.pricing.couponCode})</span>
                    <span>-{formatINR(evalResult?.pricing.discountAmount ?? 0)}</span>
                  </div>
                )}
                <div className="flex justify-between text-muted">
                  <span>Estimated GST (12%)</span>
                  <span>{formatINR(evalResult?.pricing.gstAmount ?? 0)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Shipping</span>
                  <span>
                    {!evalResult?.delivery.serviceable
                      ? 'Not added yet'
                      : evalResult.pricing.shippingFee === 0
                        ? 'FREE'
                        : formatINR(evalResult.pricing.shippingFee)}
                  </span>
                </div>
                <div className="pt-3 border-t border-line flex justify-between text-lg font-bold text-ink">
                  <span>{evalResult?.delivery.serviceable ? 'Total' : 'Total before delivery'}</span>
                  <span>{formatINR(evalResult?.pricing.totalAmount ?? 0)}</span>
                </div>
              </div>

              <Link
                href={`/checkout${appliedCoupon ? `?coupon=${encodeURIComponent(appliedCoupon)}` : ''}`}
                aria-disabled={!canCheckout}
                tabIndex={canCheckout ? undefined : -1}
                className="btn btn-primary btn-lg w-full"
              >
                Proceed to checkout <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
