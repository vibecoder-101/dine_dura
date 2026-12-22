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
    fetch('/api/checkout/validate', {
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
      .then((r) => r.json())
      .then((d) => setEvalResult(d))
      .catch(() => {});
  }, [items, pincode, appliedCoupon]);

  if (items.length === 0) {
    return (
      <div className="bg-[#F6F0E4] min-h-[70vh] flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-lg bg-white border border-[#E6DFD2] p-10 text-center shadow-none">
          <ShoppingCart className="w-10 h-10 text-[#24532E] mx-auto mb-3" />
          <h1 className="font-display text-3xl text-[#173A24]">Your cart is empty</h1>
          <p className="mt-2 text-sm text-[#5A6358]">
            Choose an occasion package — every box comes with exact pre-counted tableware and a mandatory dustbin liner.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              href="/packs"
              className="rounded-full bg-[#E0ECB7] hover:bg-[#EDF4DA] text-[#112418] py-3 text-sm font-bold"
            >
              Explore Packages →
            </Link>
            <Link href="/build-your-pack" className="text-xs font-semibold text-[#173A24] underline">
              Or build a custom event pack
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#faf9f3] min-h-screen py-10 pb-20">
      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16">
        <h1 className="font-display text-3xl sm:text-4xl text-[#173A24]">Your Order Cart</h1>
        <p className="text-sm text-[#5A6358] mt-1">
          Check your quantities and review the contents of each pack before checkout.
        </p>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Lines */}
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => {
              const isOpen = expanded[item.id] ?? item.lineType === 'package';
              return (
                <div key={item.id} className="rounded-lg bg-white border border-[#E6DFD2] overflow-hidden shadow-none">
                  <div className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                    <Image width={100} height={80} unoptimized
                      src={deliveryBox(item.packageVariantId)||item.image}
                      alt={item.name}
                      className="w-24 h-20 rounded-lg object-contain bg-[#FAF6EE] border border-[#ECE6DA] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#24532E]">
                            {item.lineType === 'package' ? 'Curated Package' : 'Individual piece'}
                          </span>
                          <h2 className="font-bold text-base text-[#173A24]">{item.slug?<Link className="hover:underline" href={(item.lineType==='package'?'/pack/':'/products/')+item.slug}>{item.name}</Link>:item.name}</h2>
                          <p className="text-xs text-[#5A6358]">{item.variantLabel}</p>
                          {item.linerSummary && (
                            <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#F5EDE1] text-[#70401F] px-2.5 py-0.5 text-[10px] font-semibold">
                              <Trash2 className="w-3 h-3" /> {item.linerSummary}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          aria-label="Remove line"
                          className="text-[#899186] hover:text-red-700 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2 rounded-full border border-[#D7CFC0] px-2 py-0.5 bg-[#FAF8F4]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - (item.lineType === 'addon' ? 1 : 1))}
                            className="w-6 h-6 rounded-full hover:bg-[#EAF1E7] flex items-center justify-center"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-6 h-6 rounded-full hover:bg-[#EAF1E7] flex items-center justify-center"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="flex items-center gap-4">
                          {item.componentsPreview && (
                            <button
                              type="button"
                              onClick={() => setExpanded((p) => ({ ...p, [item.id]: !isOpen }))}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#24532E]"
                            >
                              Package contents
                              {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            </button>
                          )}
                          <span className="text-lg font-bold text-[#173A24]">
                            {formatINR(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {item.componentsPreview && isOpen && (
                    <div className="bg-[#FAF7F1] border-t border-[#ECE6DA] px-5 py-3.5">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#5A6358] mb-2">
                        Exact Scaled Breakdown ({item.quantity} pack{item.quantity > 1 ? 's' : ''})
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                        {item.componentsPreview.map((c, idx) => (
                          <div
                            key={idx}
                            className={`flex items-center justify-between px-3 py-1.5 rounded-lg ${
                              c.isLiner
                                ? 'bg-[#F5EDE1] text-[#70401F] font-semibold'
                                : 'bg-white text-[#2F382E]'
                            }`}
                          >
                            <span className="inline-flex items-center gap-1.5 truncate">
                              {c.isLiner && <Lock className="w-3 h-3 shrink-0" />}
                              <span className="truncate">{c.name}</span>
                              {c.isLiner && <span className="text-[9px] uppercase">(Included)</span>}
                            </span>
                            <span className="font-bold ml-2">× {c.qtyPerPack * item.quantity}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Authoritative Server Summary */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-lg bg-white border border-[#E6DFD2] p-6 shadow-none space-y-4">
              <h2 className="font-display text-2xl text-[#173A24]">Order Summary</h2>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#5A6358]">
                  Delivery Pincode
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g. 500033"
                  className="mt-1 w-full rounded-md border border-[#D7CFC0] px-3 py-2 text-xs"
                />
                {evalResult?.delivery && (
                  <p className={`mt-1 text-[11px] ${evalResult.delivery.serviceable ? 'text-[#24532E]' : 'text-amber-800'}`}>
                    {evalResult.delivery.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#5A6358] flex items-center gap-1">
                  <Tag className="w-3 h-3" /> Coupon Code
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="ECO10 or DINEDURA100"
                    className="flex-1 rounded-md border border-[#D7CFC0] px-3 py-2 text-xs uppercase"
                  />
                  <button
                    type="button"
                    onClick={() => setAppliedCoupon(couponInput)}
                    className="rounded-md bg-[#173A24] text-white px-4 text-xs font-semibold"
                  >
                    Apply
                  </button>
                </div>
                {evalResult?.couponMessage && (
                  <p className="mt-1 text-[11px] text-[#24532E]">{evalResult.couponMessage}</p>
                )}
              </div>

              {evalResult && evalResult.errors.length > 0 && (
                <div className="rounded-md bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 space-y-1">
                  {evalResult.errors.map((err, i) => (
                    <div key={i} className="flex items-start gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{err}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-3 border-t border-[#ECE6DA] space-y-2 text-sm">
                <div className="flex justify-between text-[#5A6358]">
                  <span>Subtotal</span>
                  <span>{formatINR(evalResult?.pricing.subtotal ?? 0)}</span>
                </div>
                {(evalResult?.pricing.discountAmount ?? 0) > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Discount ({evalResult?.pricing.couponCode})</span>
                    <span>-{formatINR(evalResult?.pricing.discountAmount ?? 0)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#5A6358]">
                  <span>Estimated GST (12%)</span>
                  <span>{formatINR(evalResult?.pricing.gstAmount ?? 0)}</span>
                </div>
                <div className="flex justify-between text-[#5A6358]">
                  <span>Shipping</span>
                  <span>
                    {evalResult?.pricing.shippingFee === 0
                      ? 'FREE'
                      : formatINR(evalResult?.pricing.shippingFee ?? 0)}
                  </span>
                </div>
                <div className="pt-3 border-t border-[#E5DED0] flex justify-between text-lg font-bold text-[#173A24]">
                  <span>Total (Server Verified)</span>
                  <span>{formatINR(evalResult?.pricing.totalAmount ?? 0)}</span>
                </div>
              </div>

              <Link
                href={`/checkout${appliedCoupon ? `?coupon=${encodeURIComponent(appliedCoupon)}` : ''}`}
                className={`w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold transition ${
                  evalResult?.valid
                    ? 'bg-[#E0ECB7] hover:bg-[#EDF4DA] text-[#112418]'
                    : 'bg-stone-200 text-stone-500 pointer-events-none'
                }`}
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </Link>
              <p className="text-[10px] text-center text-[#758073]">
                Server recalculates & rejects any tampered total before stock reservation.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
