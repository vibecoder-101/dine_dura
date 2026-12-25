'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
  Users,
} from 'lucide-react';
import { useCart } from '@/components/CartContext';
import { Field } from '@/components/Field';
import { formatINR } from '@/lib/domain';
import { shopName, soldInPacksOf } from '@/lib/catalogNames';
import type { PublicProduct } from '@/lib/publicProduct';
import { studioPiece } from '@/lib/studio';

interface ProdOption extends PublicProduct {
  availableStock: number;
}

const picture = (p: ProdOption) =>
  studioPiece(p.sku) || p.realImage || p.image;

export default function BuildYourPackPage() {
  const router = useRouter();
  const { addItem } = useCart();

  const [products, setProducts] = useState<ProdOption[]>([]);
  const [occasion, setOccasion] = useState('Family Gathering');
  const [guestCount, setGuestCount] = useState(30);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [pincode, setPincode] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedQuote, setSubmittedQuote] = useState<{ id: string; estimatedTotal: number } | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((d) => {
        const list: ProdOption[] = (d.products || []).map((p: ProdOption) => ({
          ...p,
          name: shopName(p.name),
        }));
        setProducts(list);
        // Smart starter recommendation for 30 guests
        setQuantities({
          'sku-bag-11-plt': 30,
          'sku-bag-7-plt': 30,
          'sku-bag-180-bwl': 30,
          'sku-cup-210-rip': 30,
          'sku-spn-wood-140': 30,
          'sku-frk-wood-140': 30,
          'sku-nap-tbl': 50,
        });
      });
  }, []);

  const applyPresetRatio = (count: number) => {
    setGuestCount(count);
    setQuantities({
      'sku-bag-11-plt': count,
      'sku-bag-7-plt': count,
      'sku-bag-180-bwl': count,
      'sku-cup-210-rip': count,
      'sku-spn-wood-140': count,
      'sku-frk-wood-140': count,
      'sku-nap-tbl': Math.ceil(count * 1.6),
    });
  };

  // A waste bag is always added, scaled to the number of guests
  const linerProduct =
    products.find((p) => p.id === 'sku-lin-lrg') ||
    products.find((p) => p.category === 'dustbin-liner');
  const autoLinerCount = Math.max(1, Math.ceil(guestCount / 20));

  const selectableProducts = products.filter((p) => p.category !== 'dustbin-liner');

  const itemLines = selectableProducts
    .filter((p) => (quantities[p.id] || 0) > 0)
    .map((p) => ({
      product: p,
      qty: quantities[p.id] || 0,
      total: p.unitPrice * (quantities[p.id] || 0),
    }));

  const linerTotal = linerProduct ? linerProduct.unitPrice * autoLinerCount : 0;
  const estimatedSubtotal =
    itemLines.reduce((sum, l) => sum + l.total, 0) + linerTotal;

  const addCustomToCart = () => {
    if (itemLines.length === 0) {
      setError('Select at least one tableware item before adding to cart.');
      return;
    }
    setError('');
    for (const line of itemLines) {
      addItem({
        lineType: 'addon',
        productVariantId: line.product.id,
        name: line.product.name,
        variantLabel: `Custom pack, ${occasion.toLowerCase()}`,
        unitPrice: line.product.unitPrice,
        quantity: line.qty,
        image: picture(line.product),
      });
    }
    if (linerProduct) {
      addItem({
        lineType: 'addon',
        productVariantId: linerProduct.id,
        name: linerProduct.name,
        variantLabel: `Sized for ${guestCount} guest${guestCount > 1 ? 's' : ''}`,
        unitPrice: linerProduct.unitPrice,
        quantity: autoLinerCount,
        image: picture(linerProduct),
      });
    }
    router.push('/cart');
  };

  const submitQuoteEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const selectedItems = itemLines.map((l) => ({
        productVariantId: l.product.id,
        quantity: l.qty,
      }));
      if (linerProduct) {
        selectedItems.push({ productVariantId: linerProduct.id, quantity: autoLinerCount });
      }
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          occasion,
          guestCount,
          eventDate: eventDate || undefined,
          contactName,
          phone,
          email,
          pincode,
          notes,
          selectedItems,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit quote.');
      } else {
        setSubmittedQuote(data.quote);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-paper min-h-screen pb-16">
      <div className="w-full bg-forest text-cream catalogBanner py-14 border-b border-white/10">
        <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16">
          <span className="eyebrow eyebrow-light">
            Build your own & bulk orders
          </span>
          <h1 className="title-page mt-2">
            Create your custom tableware pack
          </h1>
          <p className="mt-2 text-base text-cream-muted max-w-2xl">
            Planning a non-standard gathering, wedding, temple annadanam, or corporate lunch? Pick your guest count and mix Sugarcane Bagasse & Areca items. We add the right number of waste bags for you.
          </p>
        </div>
      </div>

      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT: Step 1 & 2 Builder */}
        <div className="lg:col-span-8 space-y-6">
          <div className="card p-6">
            <h2 className="title-card text-ink">1. Occasion & guest count</h2>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="occasion-type" className="field-label">Occasion</label>
                <select
                  id="occasion-type"
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="field mt-1.5 w-full"
                >
                  <option>Travel / Picnic</option>
                  <option>Individual Meal Prep</option>
                  <option>Family Gathering</option>
                  <option>Birthday / Snacks Party</option>
                  <option>Pooja / Prasad Ceremony</option>
                  <option>Wedding / Function</option>
                  <option>Corporate Event</option>
                </select>
              </div>
              <div>
                <label htmlFor="guest-count" className="field-label flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-leaf" /> Expected guests: <strong>{guestCount}</strong>
                </label>
                <input
                  id="guest-count"
                  type="range"
                  min={1}
                  max={250}
                  value={guestCount}
                  onChange={(e) => applyPresetRatio(Number(e.target.value))}
                  className="mt-3 w-full accent-pine"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[1, 6, 15, 25, 50, 100, 200].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => applyPresetRatio(n)}
                      aria-pressed={guestCount === n}
                      className="chip"
                    >
                      {n} {n === 1 ? 'person' : 'guests'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="title-card text-ink">2. Choose plates, bowls, cups & cutlery</h2>
            <p className="text-sm text-muted mt-1">
              We’ve filled in quantities for {guestCount} guest{guestCount > 1 ? 's' : ''}. Change any item below.
            </p>
            <div className="mt-4 divide-y divide-line">
              {selectableProducts.map((prod) => {
                const pack = soldInPacksOf(prod.id);
                const qty = Math.ceil((quantities[prod.id] || 0) / pack);
                const most = Math.floor(prod.availableStock / pack);
                const step = pack > 1 ? 1 : 5;
                const setQty = (n: number) =>
                  setQuantities((p) => ({
                    ...p,
                    [prod.id]: Math.max(0, n) * pack,
                  }));
                return (
                  <div key={prod.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-x-4 gap-y-2.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={picture(prod)}
                        alt=""
                        className="w-12 h-12 rounded-md object-cover shrink-0 border border-line"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-ink">{prod.name}</div>
                        <div className="text-xs text-muted">
                          {formatINR(prod.unitPrice * pack)} / {pack > 1 ? 'pack' : prod.unitLabel} · {most} in stock
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 pl-15 sm:pl-0">
                      <button
                        type="button"
                        onClick={() => setQty(qty - step)}
                        aria-label={`Remove ${step} of ${prod.name}`}
                        disabled={qty === 0}
                        className="icon-btn border border-line"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        type="number"
                        min={0}
                        max={most}
                        value={qty}
                        onChange={(e) => setQty(Math.floor(Number(e.target.value)) || 0)}
                        aria-label={`Quantity of ${prod.name}`}
                        className="field w-16 min-h-10 px-1 text-center text-sm font-semibold"
                      />
                      <button
                        type="button"
                        onClick={() => setQty(Math.min(most, qty + step))}
                        aria-label={`Add ${step} of ${prod.name}`}
                        disabled={qty >= most}
                        className="icon-btn border border-line"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* The waste bag is always added, so it has no quantity control */}
              {linerProduct && (
                <div className="py-4 px-3 -mx-3 mt-2 rounded-lg bg-clay-tint border border-clay-line flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-md bg-clay text-white flex items-center justify-center shrink-0">
                      <Trash2 className="w-5 h-5" />
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-ink">{linerProduct.name}</span>
                        <span className="badge bg-white text-clay">
                          <Lock className="w-3 h-3" /> Always added
                        </span>
                      </div>
                      <div className="text-xs text-muted">
                        1 large bag for every 20 guests, {formatINR(linerProduct.unitPrice)} each.
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold text-clay">× {autoLinerCount}</div>
                    <div className="text-xs font-semibold text-ink">{formatINR(linerTotal)}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: Live Summary + Instant Add OR Bulk Enquiry */}
        <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
          <div className="rounded-xl bg-forest text-cream p-6">
            <h3 className="title-card">Custom pack summary</h3>
            <p className="text-sm text-cream-muted mt-1">
              {occasion} · {guestCount} guest{guestCount > 1 ? 's' : ''}
            </p>
            <div className="mt-4 space-y-2 text-sm max-h-64 overflow-y-auto pr-1">
              {itemLines.map((l) => (
                <div key={l.product.id} className="flex justify-between gap-2 text-cream">
                  <span>{l.qty / soldInPacksOf(l.product.id)}× {l.product.name}</span>
                  <span className="font-semibold shrink-0">{formatINR(l.total)}</span>
                </div>
              ))}
              {linerProduct && (
                <div className="flex justify-between gap-2 text-lime pt-2 border-t border-white/10">
                  <span>{autoLinerCount}× {linerProduct.name}</span>
                  <span className="font-semibold">{formatINR(linerTotal)}</span>
                </div>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-white/15 flex items-baseline justify-between">
              <span className="text-sm text-cream-muted">Estimated subtotal</span>
              <span className="text-2xl font-bold text-lime">{formatINR(estimatedSubtotal)}</span>
            </div>
            <p className="text-xs text-cream-muted mt-1">GST and delivery are added at checkout.</p>

            <button
              type="button"
              onClick={addCustomToCart}
              className="btn btn-light btn-lg mt-5 w-full"
            >
              <ShoppingCart className="w-4 h-4" /> Add custom pack to cart
            </button>
          </div>

          <div className="card p-6">
            <h3 className="title-card text-ink">Need bulk pricing or an invoice?</h3>
            <p className="text-sm text-muted mt-1">
              Send us this list and we’ll reply with a bulk price.
            </p>
            {submittedQuote ? (
              <div className="mt-4 rounded-lg bg-sage p-4 text-sm text-ink space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-leaf" /> Enquiry sent
                </div>
                <div>Reference: <strong className="font-mono">{submittedQuote.id}</strong></div>
                <div>Est. Value: <strong>{formatINR(submittedQuote.estimatedTotal)}</strong></div>
                <p className="text-muted pt-1">We’ll get in touch using the details you gave us.</p>
              </div>
            ) : (
              <form onSubmit={submitQuoteEnquiry} className="mt-4 space-y-3.5 text-xs">
                <Field
                  label="Your name"
                  autoComplete="name"
                  minLength={2}
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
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
                <Field
                  label="Email"
                  optional
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Field
                  label="Delivery pincode"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={6}
                  pattern="[0-9]{6}"
                  title="Enter a 6-digit pincode"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                />
                <Field
                  label="Event date"
                  optional
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                />
                <div>
                  <label htmlFor="quote-notes" className="field-label mb-1.5">
                    Notes <span className="font-normal text-muted">(optional)</span>
                  </label>
                  <textarea
                    id="quote-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Branding, delivery time or GST invoice"
                    rows={2}
                    className="field w-full py-3"
                  />
                </div>
                {error && <p className="text-danger text-sm font-medium">{error}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-outline w-full"
                >
                  {submitting ? 'Submitting…' : 'Request a quote'} <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
