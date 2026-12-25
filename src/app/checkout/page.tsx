'use client';

import { cartUnit } from '@/lib/catalogNames';
import { deliveryBox } from '@/lib/packaging';
import Image from 'next/image';
import React, { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Lock,
  Smartphone,
  Truck,
} from 'lucide-react';
import { useCart } from '@/components/CartContext';
import { Field } from '@/components/Field';
import { formatINR } from '@/lib/domain';

function CheckoutFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { items, pincode, setPincode, clearCart } = useCart();

  const couponCode = searchParams.get('coupon') || undefined;

  const [account, setAccount] = useState<string>();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/customer/session', {
      signal: controller.signal,
      cache: 'no-store',
    })
      .then((r) => r.json())
      .then(({ customer }) => {
        if (customer) {
          setAccount(customer.email);
          setName((n) => n || customer.name);
          setEmail((e) => e || customer.email);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const filledCity = useRef('');
  const [paymentMethod, setPaymentMethod] = useState<
    'upi' | 'card' | 'netbanking' | 'cod'
  >(process.env.NODE_ENV === 'development' ? 'upi' : 'cod');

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

  const needsPincode = pincode.length < 6;
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (items.length === 0) return;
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
        couponCode,
      }),
    })
      .then(async (r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((d) => {
        if (controller.signal.aborted) return;
        setError('');
        setServerQuote(d);
        const zone = d.delivery?.zone;
        if (zone) {
          // Wider zones are named "… Region", which is not a city to post to.
          const nextCity = zone.city.endsWith(' Region') ? '' : zone.city;
          const previousCity = filledCity.current;
          filledCity.current = nextCity;
          setCity((c) => nextCity || (c === previousCity ? '' : c));
          setStateName(zone.state);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setServerQuote(null);
          setError('Unable to refresh pricing. Please reload checkout.');
        }
      });
    return () => controller.abort();
  }, [items, pincode, couponCode]);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!serverQuote?.valid) {
      setError(
        serverQuote?.errors?.join(' ') ||
          'Please check your details and try again.',
      );
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const body = JSON.stringify({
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
      });
      // Keep the same attempt after timeouts or a lost response. No contact
      // or delivery fields are persisted in browser storage.
      const storageKey = 'dd-checkout-attempt';
      const key = sessionStorage.getItem(storageKey) || crypto.randomUUID();
      sessionStorage.setItem(storageKey, key);
      const submit = () =>
        fetch('/api/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': key,
          },
          body,
          signal: AbortSignal.timeout(15000),
        });
      let res = await submit().catch(() => null);
      if (!res || res.status === 503) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        res = await submit();
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Order creation failed.');
        setSubmitting(false);
        return;
      }

      const orderId = data.order.orderNumber;
      sessionStorage.removeItem(storageKey);
      clearCart();
      router.push(`/orders/${orderId}`);
    } catch {
      setError(
        'We could not confirm your order. Retry with the same details in this tab.',
      );
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="bg-paper min-h-[70vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full card p-8 text-center">
          <h1 className="title-section text-ink">
            No items to checkout
          </h1>
          <Link
            href="/packs"
            className="btn btn-primary mt-5"
          >
            Browse packages
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-paper min-h-screen py-10 pb-20">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="title-page text-ink">
              Secure checkout
            </h1>
            <p className="text-sm text-muted mt-1">
              {account ? (
                'Signed in as ' + account
              ) : (
                <>
                  <Link className="underline" href="/account?next=checkout">
                    Sign in to save this order
                  </Link>{' '}
                  or continue as a guest.
                </>
              )}
            </p>
          </div>
        </div>

        <form
          onSubmit={handlePlaceOrder}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1 */}
            <div className="card p-6 space-y-4">
              <h2 className="title-card text-ink">
                1. Contact details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <Field
                  label="Full name"
                  autoComplete="name"
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <Field
                  label="Mobile number"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={10}
                  pattern="[0-9]{10}"
                  title="Enter a 10-digit mobile number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                />
              </div>
              <Field
                label="Email for order updates"
                optional
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {/* Step 2 */}
            <div className="card p-6 space-y-4">
              <h2 className="title-card text-ink">
                2. Delivery address
              </h2>
              <Field
                label="Flat or house number, street and area"
                autoComplete="street-address"
                minLength={5}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Field
                  label="Pincode"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={6}
                  pattern="[0-9]{6}"
                  title="Enter a 6-digit pincode"
                  value={pincode}
                  onChange={(e) =>
                    setPincode(e.target.value.replace(/\D/g, ''))
                  }
                />
                <Field
                  label="City"
                  autoComplete="address-level2"
                  minLength={2}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
                <Field
                  label="State"
                  autoComplete="address-level1"
                  minLength={2}
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                />
              </div>
              <Field
                label="Landmark"
                optional
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
              />
              {needsPincode && (
                <p className="text-sm text-muted">
                  Enter your pincode to see the delivery charge and date.
                </p>
              )}
              {!needsPincode && serverQuote?.delivery && (
                <div
                  className={`rounded-md px-3.5 py-2.5 text-sm flex items-center gap-2 ${
                    serverQuote.delivery.serviceable
                      ? 'bg-sage text-ink'
                      : 'bg-clay-tint text-clay border border-clay-line'
                  }`}
                >
                  {serverQuote.delivery.serviceable ? (
                    <CheckCircle2 className="w-4 h-4 text-leaf shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-clay shrink-0" />
                  )}
                  <span>{serverQuote.delivery.message}</span>
                </div>
              )}
            </div>

            {/* Step 3 */}
            <div className="card p-6 space-y-3">
              <h2 className="title-card text-ink">
                3. Payment method
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    id: 'upi',
                    label: 'UPI (demo)',
                    icon: Smartphone,
                    sub: 'Development simulation',
                  },
                  {
                    id: 'card',
                    label: 'Card (demo)',
                    icon: CreditCard,
                    sub: 'Visa, Mastercard, RuPay',
                  },
                  {
                    id: 'netbanking',
                    label: 'Net banking (demo)',
                    icon: Lock,
                    sub: 'All major Indian banks',
                  },
                  {
                    id: 'cod',
                    label: 'Cash on Delivery',
                    icon: Truck,
                    sub:
                      serverQuote?.delivery?.zone?.codAvailable === false
                        ? 'Unavailable for pincode'
                        : 'Pay when box arrives',
                  },
                ].map((pm) => {
                  const Icon = pm.icon;
                  if (pm.id !== 'cod' && process.env.NODE_ENV !== 'development')
                    return null;
                  const disabled =
                    pm.id === 'cod' &&
                    serverQuote?.delivery?.zone?.codAvailable === false;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      disabled={disabled}
                      onClick={() =>
                        setPaymentMethod(pm.id as typeof paymentMethod)
                      }
                      className={`text-left rounded-lg border p-3.5 flex items-start gap-3 transition ${
                        paymentMethod === pm.id
                          ? 'border-pine bg-sage/70 ring-1 ring-pine'
                          : 'border-line bg-paper'
                      } ${disabled ? 'opacity-45 cursor-not-allowed' : ''}`}
                    >
                      <Icon className="w-4 h-4 text-leaf mt-0.5 shrink-0" />
                      <div>
                        <div className="text-sm font-semibold text-ink">
                          {pm.label}
                        </div>
                        <div className="text-xs text-muted">
                          {pm.sub}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="lg:col-span-5 card p-6 space-y-4">
            <h2 className="title-card text-ink">
              Review & confirm
            </h2>
            <div className="space-y-2.5 text-sm">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between gap-2 pb-2 border-b border-line"
                >
                  {deliveryBox(item.packageVariantId) && (
                    <Image
                      width={86}
                      height={58}
                      className="self-start rounded shrink-0"
                      unoptimized
                      src={deliveryBox(item.packageVariantId)!}
                      alt=""
                    />
                  )}
                  <div className="flex-1">
                    <div className="font-semibold text-ink">
                      {item.quantity / cartUnit(item)}× {item.name}
                    </div>
                    <div className="text-muted">{item.variantLabel}</div>
                    {item.linerSummary && (
                      <div className="text-clay font-medium">
                        ✓ {item.linerSummary}
                      </div>
                    )}
                  </div>
                  <span className="font-bold text-ink">
                    {formatINR(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {serverQuote && (
              <div className="space-y-1.5 text-sm pt-2">
                <div className="flex justify-between text-muted">
                  <span>Subtotal</span>
                  <span>{formatINR(serverQuote.pricing.subtotal)}</span>
                </div>
                {serverQuote.pricing.discountAmount > 0 && (
                  <div className="flex justify-between text-leaf font-medium">
                    <span>Discount</span>
                    <span>
                      -{formatINR(serverQuote.pricing.discountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-muted">
                  <span>GST (12%)</span>
                  <span>{formatINR(serverQuote.pricing.gstAmount)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Delivery</span>
                  <span>
                    {!serverQuote.delivery.serviceable
                      ? 'Not added yet'
                      : serverQuote.pricing.shippingFee === 0
                        ? 'FREE'
                        : formatINR(serverQuote.pricing.shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between text-lg font-bold text-ink pt-3 border-t border-line">
                  <span>
                    {serverQuote.delivery.serviceable
                      ? 'Amount payable'
                      : 'Total before delivery'}
                  </span>
                  <span>{formatINR(serverQuote.pricing.totalAmount)}</span>
                </div>
              </div>
            )}

            {error && (
              <div role="alert" className="rounded-md bg-danger-tint border border-danger/30 px-3.5 py-2.5 text-sm text-danger font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={
                submitting ||
                !serverQuote ||
                (paymentMethod === 'cod' &&
                  serverQuote?.delivery?.zone?.codAvailable === false)
              }
              className="btn btn-primary btn-lg w-full"
            >
              {submitting
                ? 'Placing your order…'
                : serverQuote?.valid
                  ? `Place order — ${formatINR(serverQuote.pricing.totalAmount)}`
                  : 'Place order'}
            </button>
            <p className="text-xs text-center text-muted">
              {paymentMethod === 'cod'
                ? 'Pay the full amount on delivery.'
                : 'Demo checkout only. No money will be charged.'}
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-paper p-12 text-center text-sm">
          Loading checkout…
        </div>
      }
    >
      <CheckoutFormContent />
    </Suspense>
  );
}
