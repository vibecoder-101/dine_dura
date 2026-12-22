'use client';

import {deliveryBox} from '@/lib/packaging';
import Image from 'next/image';
import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, CheckCircle2, CreditCard, Lock, ShieldCheck, Smartphone, Truck } from 'lucide-react';
import { useCart } from '@/components/CartContext';
import { formatINR } from '@/lib/domain';

function CheckoutFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { items, pincode, setPincode, clearCart } = useCart();

  const couponCode = searchParams.get('coupon') || undefined;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('Hyderabad');
  const [stateName, setStateName] = useState('Telangana');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking' | 'cod'>('upi');

  const [serverQuote, setServerQuote] = useState<{
    valid: boolean;
    errors: string[];
    pricing: {
      subtotal: number;
      discountAmount: number;
      gstAmount: number;
      shippingFee: number;
      totalAmount: number;
    };
    delivery: {
      serviceable: boolean;
      message: string;
      zone?: { city: string; state: string; codAvailable: boolean };
    };
  } | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (items.length === 0) return;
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
        couponCode,
      }),
    })
      .then((r) => r.json())
      .then((d) => {
        setServerQuote(d);
        if (d.delivery?.zone) {
          setCity(d.delivery.zone.city);
          setStateName(d.delivery.zone.state);
        }
      });
  }, [items, pincode, couponCode]);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serverQuote?.valid) {
      setError(serverQuote?.errors?.join(' ') || 'Please resolve validation errors first.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({
            lineType: i.lineType,
            packageVariantId: i.packageVariantId,
            productVariantId: i.productVariantId,
            quantity: i.quantity,
          })),
          customer: { name, phone, email },
          delivery: { address, landmark, city, state: stateName, pincode },
          paymentMethod,
          couponCode,
          expectedTotal: serverQuote.pricing.totalAmount,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Order creation failed.');
        setSubmitting(false);
        return;
      }

      const orderId = data.order.id;

      // For online demo payments, trigger signed server-side webhook verification (not client redirect!)
      if (paymentMethod !== 'cod') {
        await fetch('/api/payments/webhook', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-dinedura-demo-gateway': 'true',
          },
          body: JSON.stringify({
            eventId: `wh-${Date.now()}`,
            orderId,
            paymentReference: `${paymentMethod.toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`,
            status: 'paid',
          }),
        });
      }

      clearCart();
      router.push(`/orders/${orderId}`);
    } catch {
      setError('Network error while creating order.');
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="bg-[#F6F0E4] min-h-[70vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-lg bg-white border border-[#E6DFD2] p-8 text-center">
          <h1 className="font-display text-2xl text-[#173A24]">No items to checkout</h1>
          <Link href="/packs" className="mt-4 inline-block rounded-full bg-[#173A24] text-white px-6 py-2.5 text-sm font-semibold">
            Browse Packages →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#faf9f3] min-h-screen py-10 pb-20">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl text-[#173A24]">Secure Checkout</h1>
            <p className="text-xs text-[#5A6358] mt-1">
              Immutable package snapshot & atomic SKU reservation (including mandatory dustbin liners).
            </p>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#EAF1E7] text-[#173A24] px-3 py-1.5 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-[#24532E]" /> Server-Verified Pricing
          </span>
        </div>

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1 */}
            <div className="rounded-lg bg-white border border-[#E6DFD2] p-6 shadow-none space-y-4">
              <h2 className="font-bold text-sm uppercase tracking-wider text-[#173A24]">1. Contact Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name *"
                  className="rounded-md border border-[#D7CFC0] px-3.5 py-2.5 text-sm"
                />
                <input
                  required
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="10-digit Mobile Number *"
                  className="rounded-md border border-[#D7CFC0] px-3.5 py-2.5 text-sm"
                />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address (optional — for order updates)"
                className="w-full rounded-md border border-[#D7CFC0] px-3.5 py-2.5 text-sm"
              />
            </div>

            {/* Step 2 */}
            <div className="rounded-lg bg-white border border-[#E6DFD2] p-6 shadow-none space-y-4">
              <h2 className="font-bold text-sm uppercase tracking-wider text-[#173A24]">2. Delivery Address</h2>
              <input
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Flat / House No., Street, Area *"
                className="w-full rounded-md border border-[#D7CFC0] px-3.5 py-2.5 text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  required
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="Pincode *"
                  className="rounded-md border border-[#D7CFC0] px-3.5 py-2.5 text-sm"
                />
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City *"
                  className="rounded-md border border-[#D7CFC0] px-3.5 py-2.5 text-sm"
                />
                <input
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="State *"
                  className="rounded-md border border-[#D7CFC0] px-3.5 py-2.5 text-sm"
                />
              </div>
              <input
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="Landmark (optional)"
                className="w-full rounded-md border border-[#D7CFC0] px-3.5 py-2.5 text-sm"
              />
              {serverQuote?.delivery && (
                <div
                  className={`rounded-md px-3.5 py-2 text-xs flex items-center gap-2 ${
                    serverQuote.delivery.serviceable ? 'bg-[#EAF1E7] text-[#173A24]' : 'bg-amber-50 text-amber-900 border border-amber-200'
                  }`}
                >
                  {serverQuote.delivery.serviceable ? (
                    <CheckCircle2 className="w-4 h-4 text-[#24532E] shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                  )}
                  <span>{serverQuote.delivery.message}</span>
                </div>
              )}
            </div>

            {/* Step 3 */}
            <div className="rounded-lg bg-white border border-[#E6DFD2] p-6 shadow-none space-y-3">
              <h2 className="font-bold text-sm uppercase tracking-wider text-[#173A24]">3. Payment Mode (Demo Gateway)</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'upi', label: 'UPI / GPay / PhonePe', icon: Smartphone, sub: 'Instant webhook verification' },
                  { id: 'card', label: 'Credit / Debit Card', icon: CreditCard, sub: 'Visa, Mastercard, RuPay' },
                  { id: 'netbanking', label: 'Net Banking', icon: Lock, sub: 'All major Indian banks' },
                  { id: 'cod', label: 'Cash on Delivery', icon: Truck, sub: serverQuote?.delivery?.zone?.codAvailable === false ? 'Unavailable for pincode' : 'Pay when box arrives' },
                ].map((pm) => {
                  const Icon = pm.icon;
                  const disabled = pm.id === 'cod' && serverQuote?.delivery?.zone?.codAvailable === false;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => setPaymentMethod(pm.id as typeof paymentMethod)}
                      className={`text-left rounded-lg border p-3.5 flex items-start gap-3 transition ${
                        paymentMethod === pm.id
                          ? 'border-[#173A24] bg-[#EAF1E7]/70 ring-1 ring-[#173A24]'
                          : 'border-[#E5DED0] bg-[#FAF8F4]'
                      } ${disabled ? 'opacity-45 cursor-not-allowed' : ''}`}
                    >
                      <Icon className="w-4 h-4 text-[#24532E] mt-0.5 shrink-0" />
                      <div>
                        <div className="text-xs font-bold text-[#173A24]">{pm.label}</div>
                        <div className="text-[11px] text-[#5A6358]">{pm.sub}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="lg:col-span-5 rounded-lg bg-white border border-[#E6DFD2] p-6 shadow-none space-y-4">
            <h2 className="font-display text-2xl text-[#173A24]">Review & Confirm</h2>
            <div className="space-y-2.5 text-xs">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between gap-2 pb-2 border-b border-[#F2ECE2]">
                  {deliveryBox(item.packageVariantId)&&<Image width={86} height={58} className="self-start rounded shrink-0" unoptimized src={deliveryBox(item.packageVariantId)!} alt="Travel Pack delivery box"/>}
                  <div className="flex-1">
                    <div className="font-semibold text-[#173A24]">
                      {item.quantity}× {item.name}
                    </div>
                    <div className="text-[#5A6358]">{item.variantLabel}</div>
                    {item.linerSummary && (
                      <div className="text-[#70401F] font-medium">✓ {item.linerSummary}</div>
                    )}
                  </div>
                  <span className="font-bold text-[#173A24]">{formatINR(item.unitPrice * item.quantity)}</span>
                </div>
              ))}
            </div>

            {serverQuote && (
              <div className="space-y-1.5 text-sm pt-2">
                <div className="flex justify-between text-[#5A6358]">
                  <span>Subtotal</span>
                  <span>{formatINR(serverQuote.pricing.subtotal)}</span>
                </div>
                {serverQuote.pricing.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Discount</span>
                    <span>-{formatINR(serverQuote.pricing.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#5A6358]">
                  <span>GST (12%)</span>
                  <span>{formatINR(serverQuote.pricing.gstAmount)}</span>
                </div>
                <div className="flex justify-between text-[#5A6358]">
                  <span>Delivery</span>
                  <span>{serverQuote.pricing.shippingFee === 0 ? 'FREE' : formatINR(serverQuote.pricing.shippingFee)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold text-[#173A24] pt-3 border-t border-[#E5DED0]">
                  <span>Amount Payable</span>
                  <span>{formatINR(serverQuote.pricing.totalAmount)}</span>
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-md bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-800 font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !serverQuote?.valid}
              className="w-full rounded-full bg-[#E0ECB7] hover:bg-[#EDF4DA] disabled:opacity-50 text-[#112418] py-3.5 text-sm font-bold transition shadow-md"
            >
              {submitting
                ? 'Validating & Confirming Order…'
                : `Place Order — ${formatINR(serverQuote?.pricing.totalAmount ?? 0)}`}
            </button>
            <p className="text-[10px] text-center text-[#758073]">
              Simulated payment confirms via idempotent server webhook (`/api/payments/webhook`).
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F6F0E4] p-12 text-center text-sm">Loading checkout…</div>}>
      <CheckoutFormContent />
    </Suspense>
  );
}
