'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  ShoppingCart,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { useCart } from '@/components/CartContext';
import { formatINR } from '@/lib/domain';
import { ProductVariant } from '@/lib/types';

interface ProdOption extends ProductVariant {
  availableStock: number;
}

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
  const [pincode, setPincode] = useState('500033');
  const [eventDate, setEventDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedQuote, setSubmittedQuote] = useState<{ id: string; estimatedTotal: number } | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((d) => {
        const list: ProdOption[] = d.products || [];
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

  // Mandatory auto-scaled dustbin liner calculation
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
        variantLabel: `Custom Pack (${occasion}) · ${line.product.sizeLabel}`,
        unitPrice: line.product.unitPrice,
        quantity: line.qty,
        image: line.product.realImage || line.product.image,
      });
    }
    if (linerProduct) {
      addItem({
        lineType: 'addon',
        productVariantId: linerProduct.id,
        name: `${linerProduct.name} (Mandatory Cleanup Liner)`,
        variantLabel: `Auto-included for ${guestCount} guests`,
        unitPrice: linerProduct.unitPrice,
        quantity: autoLinerCount,
        image: linerProduct.realImage || linerProduct.image,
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
    <div className="bg-[#faf9f3] min-h-screen pb-16">
      <div className="w-full bg-[#0E1812] text-[#FBF9F5] catalogBanner py-14 border-b border-white/10">
        <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 text-[#E0ECB7] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em]">
            <Sparkles className="w-3 h-3" /> Build Your Own & Bulk Orders
          </span>
          <h1 className="font-display text-3xl sm:text-5xl mt-3">
            Create Your Custom Tableware Pack
          </h1>
          <p className="mt-2 text-sm text-[#CFD9CA] max-w-2xl">
            Planning a non-standard gathering, wedding, temple annadanam, or corporate lunch? Pick your guest count and mix Sugarcane Bagasse & Areca items. We automatically lock in the right number of waste disposal bags.
          </p>
        </div>
      </div>

      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT: Step 1 & 2 Builder */}
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-lg bg-white border border-[#E6DFD2] p-6 shadow-none">
            <h2 className="font-display text-2xl text-[#173A24]">1. Occasion & Guest Count</h2>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-[#3B443A]">Occasion Type</label>
                <select
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-[#D7CFC0] bg-[#FAF7F1] px-3.5 py-2.5 text-sm"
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
                <label className="text-xs font-bold text-[#3B443A] flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#24532E]" /> Expected Guests: <strong>{guestCount}</strong>
                </label>
                <input
                  type="range"
                  min={1}
                  max={250}
                  value={guestCount}
                  onChange={(e) => applyPresetRatio(Number(e.target.value))}
                  className="mt-3 w-full accent-[#173A24]"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[1, 6, 15, 25, 50, 100, 200].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => applyPresetRatio(n)}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                        guestCount === n
                          ? 'bg-[#173A24] text-white'
                          : 'bg-[#FAF7F1] border border-[#DFD7C8] text-[#3B443A]'
                      }`}
                    >
                      {n} {n === 1 ? 'person' : 'guests'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-white border border-[#E6DFD2] p-6 shadow-none">
            <h2 className="font-display text-2xl text-[#173A24]">2. Choose Plates, Bowls, Cups & Cutlery</h2>
            <p className="text-xs text-[#5A6358] mt-1">
              Quantities auto-scaled to {guestCount} guests. Adjust any item individually below.
            </p>
            <div className="mt-4 divide-y divide-[#EFEAE0]">
              {selectableProducts.map((prod) => {
                const qty = quantities[prod.id] || 0;
                return (
                  <div key={prod.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={prod.realImage || prod.image}
                        alt={prod.name}
                        className="w-12 h-12 rounded-md object-cover shrink-0 border border-[#E5DED0]"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#173A24] truncate">{prod.name}</div>
                        <div className="text-[11px] text-[#5A6358]">
                          {prod.sizeLabel} · {formatINR(prod.unitPrice)}/{prod.unitLabel} · {prod.availableStock} in stock
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setQuantities((p) => ({ ...p, [prod.id]: Math.max(0, qty - 5) }))}
                        className="w-7 h-7 rounded-full border border-[#D7CFC0] text-xs font-bold text-[#173A24]"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min={0}
                        max={prod.availableStock}
                        value={qty}
                        onChange={(e) => setQuantities((p) => ({ ...p, [prod.id]: Math.max(0, Number(e.target.value) || 0) }))}
                        className="w-16 text-center rounded-lg border border-[#D7CFC0] py-1 text-xs font-bold"
                      />
                      <button
                        type="button"
                        onClick={() => setQuantities((p) => ({ ...p, [prod.id]: Math.min(prod.availableStock, qty + 5) }))}
                        className="w-7 h-7 rounded-full bg-[#173A24] text-white text-xs font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Mandatory Locked Liner Row */}
              {linerProduct && (
                <div className="py-4 px-3 -mx-3 mt-2 rounded-lg bg-[#F5EDE1] border border-[#E0CEB4] flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-md bg-[#70401F] text-white flex items-center justify-center shrink-0">
                      <Trash2 className="w-5 h-5" />
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#173A24]">{linerProduct.name}</span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#70401F] text-white text-[9px] font-bold px-2 py-0.5 uppercase">
                          <Lock className="w-2.5 h-2.5" /> Mandatory
                        </span>
                      </div>
                      <div className="text-[11px] text-[#5A4736]">
                        Auto-sized: 1 large bag per 20 guests ({formatINR(linerProduct.unitPrice)} each). Cannot be removed.
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold text-[#70401F]">× {autoLinerCount}</div>
                    <div className="text-[11px] font-semibold text-[#173A24]">{formatINR(linerTotal)}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: Live Summary + Instant Add OR Bulk Enquiry */}
        <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
          <div className="rounded-lg bg-[#132619] text-[#F6F0E4] p-6 shadow-lg">
            <h3 className="font-display text-2xl">Custom Pack Summary</h3>
            <p className="text-xs text-[#C5D0BE] mt-1">
              {occasion} · {guestCount} guest{guestCount > 1 ? 's' : ''}
            </p>
            <div className="mt-4 space-y-2 text-xs max-h-56 overflow-y-auto pr-1">
              {itemLines.map((l) => (
                <div key={l.product.id} className="flex justify-between gap-2 text-[#E5ECE0]">
                  <span className="truncate">{l.qty}× {l.product.name}</span>
                  <span className="font-semibold shrink-0">{formatINR(l.total)}</span>
                </div>
              ))}
              {linerProduct && (
                <div className="flex justify-between gap-2 text-[#E0ECB7] pt-2 border-t border-white/10">
                  <span>{autoLinerCount}× Dustbin Liner (Mandatory)</span>
                  <span className="font-semibold">{formatINR(linerTotal)}</span>
                </div>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-white/15 flex items-baseline justify-between">
              <span className="text-xs text-[#C5D0BE]">Estimated Subtotal</span>
              <span className="text-2xl font-bold text-[#E0ECB7]">{formatINR(estimatedSubtotal)}</span>
            </div>
            <p className="text-[10px] text-[#A9B6A2] mt-1">Excl. GST & pincode shipping. Validated server-side at checkout.</p>

            <button
              type="button"
              onClick={addCustomToCart}
              className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#E0ECB7] hover:bg-[#EDF4DA] text-[#112418] py-3 text-sm font-bold transition"
            >
              <ShoppingCart className="w-4 h-4" /> Add Custom Pack to Cart
            </button>
          </div>

          <div className="rounded-lg bg-white border border-[#E6DFD2] p-6 shadow-none">
            <h3 className="font-bold text-sm text-[#173A24]">Need Bulk Event Pricing / Invoice?</h3>
            <p className="text-xs text-[#5A6358] mt-1">
              Submit your build for an admin-reviewed wholesale quote.
            </p>
            {submittedQuote ? (
              <div className="mt-4 rounded-lg bg-[#EAF1E7] p-4 text-xs text-[#173A24] space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#24532E]" /> Enquiry Submitted!
                </div>
                <div>Reference: <strong className="font-mono">{submittedQuote.id}</strong></div>
                <div>Est. Value: <strong>{formatINR(submittedQuote.estimatedTotal)}</strong></div>
                <p className="text-[#4D5A4B] pt-1">Our bulk desk will respond shortly. Also visible in the Admin Console.</p>
              </div>
            ) : (
              <form onSubmit={submitQuoteEnquiry} className="mt-4 space-y-2.5 text-xs">
                <input
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Your Name *"
                  className="w-full rounded-md border border-[#D7CFC0] px-3 py-2"
                />
                <input
                  required
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="10-digit Mobile *"
                  className="w-full rounded-md border border-[#D7CFC0] px-3 py-2"
                />
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email (optional)"
                  className="w-full rounded-md border border-[#D7CFC0] px-3 py-2"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Pincode *"
                    className="rounded-md border border-[#D7CFC0] px-3 py-2"
                  />
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="rounded-md border border-[#D7CFC0] px-3 py-2"
                  />
                </div>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Branding, delivery slot or GST invoice notes..."
                  rows={2}
                  className="w-full rounded-md border border-[#D7CFC0] px-3 py-2"
                />
                {error && <p className="text-red-700 text-[11px] font-medium">{error}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[#173A24] hover:bg-[#24532E] text-white py-2.5 text-xs font-bold transition"
                >
                  {submitting ? 'Submitting…' : 'Request Custom Quote'} <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
