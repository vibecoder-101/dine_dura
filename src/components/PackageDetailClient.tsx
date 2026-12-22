'use client';

import { deliveryBox } from '@/lib/packaging';
import Image from 'next/image';
import { Gallery } from './PieceDetail';
import { descriptions, packView, studioPiece } from '@/lib/studio';
import { stories } from '@/lib/materialStories';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ChevronDown,
  ChevronRight,
  ShoppingBag,
  Minus,
  Plus,
  Check,
} from 'lucide-react';
import { useCart } from './CartContext';
import { formatINR } from '@/lib/domain';
import {
  ComputedPackageItem,
  Material,
  PackageTemplate,
  PackageVariant,
  ProductVariant,
} from '@/lib/types';

interface EnrichedVariant extends PackageVariant {
  maxAvailablePacks: number;
  limitingComponent?: ComputedPackageItem;
  hasMandatoryLiner: boolean;
  linerCountTotal: number;
  breakdown: ComputedPackageItem[];
}

interface EnrichedPackage extends Omit<PackageTemplate, 'variants'> {
  variants: EnrichedVariant[];
}

interface AddonItem extends ProductVariant {
  availableStock: number;
  material?: Material;
}

export function PackageDetailClient({
  pkg,
  addons,
  materials,
}: {
  pkg: EnrichedPackage;
  addons: AddonItem[];
  materials: Material[];
}) {
  const { addItem, pincode, setPincode } = useCart();

  const [selectedVariantId, setSelectedVariantId] = useState(
    pkg.variants[0]?.id,
  );
  const [packCount, setPackCount] = useState(1);
  const [addonQty, setAddonQty] = useState<Record<string, number>>({});
  const [pinInput, setPinInput] = useState(pincode);
  const [deliveryInfo, setDeliveryInfo] = useState<{
    serviceable: boolean;
    message: string;
  } | null>(null);
  const [lastQuote, setQuoteData] = useState<{
    packageVariantId: string;
    packCount: number;
    stockSufficient: boolean;
    maxAvailablePacks: number;
    linerCountTotal: number;
    scaledItems: ComputedPackageItem[];
    pricing: {
      packageSubtotal: number;
      addonsSubtotal: number;
      subtotal: number;
      gstAmount: number;
      shippingFee: number;
      total: number;
    };
  } | null>(null);
  const [addedToast, setAddedToast] = useState(false);

  const selectedVariant =
    pkg.variants.find((v) => v.id === selectedVariantId) || pkg.variants[0];

  const hasAreca = selectedVariant.breakdown.some(
    (b) => b.materialId === 'mat-areca',
  );
  const view = packView(pkg.occasionSlug, selectedVariant.edition);
  const studio = view
    ? '/images/atelier/' + view + '.webp'
    : '/images/editorial/' + pkg.occasionSlug + '.jpg';
  const packaging = deliveryBox(selectedVariant.id);
  const original =
    view && !['individual', 'family', 'function'].includes(view)
      ? '/images/real/pack-' + view + '.jpg'
      : '';
  // Server-authoritative live quote recalculation whenever variant, pack count or add-ons change
  useEffect(() => {
    const selectedAddons = Object.entries(addonQty)
      .filter(([, q]) => q > 0)
      .map(([productVariantId, quantity]) => ({ productVariantId, quantity }));

    const controller = new AbortController();
    fetch('/api/package-quotes', {
      signal: controller.signal,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        packageVariantId: selectedVariant.id,
        packCount,
        addons: selectedAddons,
        pincode: /^\d{6}$/.test(pinInput) ? pinInput : undefined,
      }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (!d.error) {
          setQuoteData(d);
          if (d.delivery) setDeliveryInfo(d.delivery);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [selectedVariant.id, packCount, addonQty, pinInput]);

  const checkPincode = async () => {
    setPincode(pinInput);
    const res = await fetch(
      `/api/pincode?code=${encodeURIComponent(pinInput)}`,
    );
    const data = await res.json();
    setDeliveryInfo(data);
  };

  const handleAddToCart = () => {
    const linerLine = selectedVariant.breakdown.find((b) => b.isLiner);
    addItem({
      lineType: 'package',
      packageVariantId: selectedVariant.id,
      slug: pkg.slug,
      name: pkg.name,
      variantLabel: selectedVariant.label,
      servesCount: selectedVariant.servesCount,
      unitPrice: selectedVariant.basePrice,
      quantity: packCount,
      image: packaging || studio,
      linerSummary: linerLine
        ? `${linerLine.quantityPerPack}× ${linerLine.name} included per pack`
        : 'Dustbin liner included',
      componentsPreview: selectedVariant.breakdown.map((b) => ({
        name: b.name,
        qtyPerPack: b.quantityPerPack,
        isLiner: b.isLiner,
      })),
    });

    for (const [productVariantId, qty] of Object.entries(addonQty)) {
      if (qty > 0) {
        const prod = addons.find((a) => a.id === productVariantId);
        if (prod) {
          addItem({
            lineType: 'addon',
            productVariantId: prod.id,
            name: prod.name,
            variantLabel: `Add-on · ${prod.sizeLabel}`,
            unitPrice: prod.unitPrice,
            quantity: qty,
            image: studioPiece(prod.sku) || prod.realImage || prod.image,
          });
        }
      }
    }

    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 3000);
  };

  const quoteData =
    lastQuote?.packageVariantId === selectedVariant.id &&
    lastQuote.packCount === packCount
      ? lastQuote
      : null;
  const displayItems =
    quoteData?.scaledItems ||
    selectedVariant.breakdown.map((b) => ({
      ...b,
      totalQuantity: b.quantityPerPack * packCount,
    }));

  const maxPacks =
    quoteData?.maxAvailablePacks ?? selectedVariant.maxAvailablePacks;
  const outOfStock = maxPacks <= 0;

  const title = pkg.name.replace(/^DD /, '');
  const totalGuests = packCount * selectedVariant.servesCount;
  const extras = addons.filter((a) =>
    [
      'sku-cup-210-rip',
      'sku-lin-lrg',
      'sku-nap-tbl',
      'sku-spn-wood-140',
      'sku-frk-wood-140',
      'sku-bag-7-plt',
    ].includes(a.id),
  );
  const extraCost = extras.reduce(
    (sum, a) => sum + a.unitPrice * (addonQty[a.id] || 0),
    0,
  );
  const model = displayItems
    .map((i) => addons.find((a) => a.id === i.productVariantId)?.sku)
    .find((sku) => stories.some((story) => story.sku === sku));
  return (
    <div className="piecesPage">
      <div className="pieceWrap detailWrap">
        <nav className="pieceCrumbs">
          <Link href="/packs">Packages</Link>
          <ChevronRight />
          <span>{title}</span>
        </nav>
        <div className="pieceDetail">
          <Gallery
            key={packaging || studio}
            packaging={packaging}
            studio={studio}
            caption={
              view
                ? 'AI studio illustration · See exact quantities in pack contents'
                : 'Occasion inspiration'
            }
            p={{
              name: title,
              photo: original,
              sku: model || '',
              reference: undefined,
            }}
          />
          <div className="pieceInfo">
            <div className="packEyebrow">
              Tableware for {selectedVariant.servesCount}{' '}
              {selectedVariant.servesCount === 1 ? 'guest' : 'guests'}
            </div>
            <h1>{title}</h1>
            <p className="pieceUse">
              {descriptions[pkg.occasionSlug] || pkg.description}
            </p>
            <div className="unitCost">
              <strong>{formatINR(selectedVariant.basePrice)}</strong> per pack
              <span>Excludes GST and delivery</span>
            </div>
            {pkg.variants.length > 1 && (
              <div className="pieceChoices">
                <b>
                  {pkg.occasionSlug === 'travel'
                    ? 'Place setting'
                    : 'Pack size and style'}
                </b>
                <div>
                  {pkg.variants.map((v) => {
                    const active = selectedVariant.id === v.id;
                    const label =
                      pkg.occasionSlug === 'travel'
                        ? v.edition?.startsWith('3CT')
                          ? '3-compartment tray'
                          : 'Round plate & bowl'
                        : v.label.replace('Persons', 'guests');
                    return (
                      <button
                        key={v.id}
                        aria-pressed={active}
                        onClick={() => {
                          setSelectedVariantId(v.id);
                          setPackCount(1);
                          setAddedToast(false);
                        }}
                      >
                        {active && <Check size={15} />}
                        {label}
                        {!v.maxAvailablePacks ? ' · Sold out' : ''}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {hasAreca && (
              <p className="materialCaution">
                Botanical identification and food-contact testing are pending
                for the areca pieces.{' '}
                <Link href="/materials#areca-palm-leaf">Material notes</Link>
              </p>
            )}
            <div className="qtyHeader">
              <label htmlFor="qty">Number of packs</label>
              <span>
                Serves {totalGuests} {totalGuests === 1 ? 'guest' : 'guests'}
              </span>
            </div>
            <div className="purchaseRow">
              <div className="pieceStepper">
                <button
                  aria-label="Decrease packs"
                  disabled={packCount <= 1}
                  onClick={() => setPackCount(packCount - 1)}
                >
                  <Minus size={17} />
                </button>
                <input id="qty" value={packCount} readOnly />
                <button
                  aria-label="Increase packs"
                  disabled={packCount >= maxPacks}
                  onClick={() => setPackCount(packCount + 1)}
                >
                  <Plus size={17} />
                </button>
              </div>
              <button
                className="buyPiece"
                disabled={
                  outOfStock ||
                  packCount > maxPacks ||
                  quoteData?.stockSufficient === false
                }
                onClick={handleAddToCart}
              >
                <ShoppingBag size={18} />
                {outOfStock
                  ? 'Sold out'
                  : 'Add to cart · ' +
                    formatINR(
                      packCount * selectedVariant.basePrice + extraCost,
                    )}
              </button>
            </div>
            <div role="status">
              {addedToast && (
                <div className="addedPiece">
                  <Check size={16} />
                  Added to cart<Link href="/cart">View cart →</Link>
                </div>
              )}
              {!outOfStock &&
                (packCount > maxPacks ||
                  quoteData?.stockSufficient === false) && (
                  <p className="quantityNote">
                    Insufficient stock. Reduce the number of packs or extras.
                  </p>
                )}
            </div>
            <details open>
              <summary>
                Pack contents <ChevronDown />
              </summary>
              {displayItems.map((item) => {
                const a = addons.find((a) => a.id === item.productVariantId);
                const tissue = item.productVariantId === 'sku-nap-pkt15';
                return (
                  <div className="packLine" key={item.productVariantId}>
                    {a && (
                      <Image
                        unoptimized
                        width={52}
                        height={52}
                        alt=""
                        src={studioPiece(a.sku) || a.image}
                      />
                    )}
                    {a ? (
                      <Link href={'/products/' + a.slug}>
                        {tissue ? 'Pocket tissues' : item.name}
                      </Link>
                    ) : (
                      item.name
                    )}
                    <span>
                      {item.totalQuantity}
                      {tissue ? ' sheets' : ''}
                    </span>
                  </div>
                );
              })}
            </details>
            <details>
              <summary>
                Optional extras {extraCost > 0 && ' · ' + formatINR(extraCost)}
                <ChevronDown />
              </summary>
              {extras.map((a) => {
                const qty = addonQty[a.id] || 0;
                function adjust(n: number) {
                  setAddonQty((prev) => ({
                    ...prev,
                    [a.id]: Math.min(a.availableStock, Math.max(0, qty + n)),
                  }));
                  setAddedToast(false);
                }
                return (
                  <div className="packLine" key={a.id}>
                    <div>
                      {a.name}
                      <br />
                      {formatINR(a.unitPrice)} per {a.unitLabel}
                    </div>
                    <div className="pieceStepper">
                      <button
                        aria-label={'Remove five ' + a.name}
                        disabled={!qty}
                        onClick={() => adjust(-5)}
                      >
                        <Minus size={15} />
                      </button>
                      {qty}
                      <button
                        aria-label={'Add five ' + a.name}
                        disabled={qty >= a.availableStock}
                        onClick={() => adjust(5)}
                      >
                        <Plus size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </details>
            <details>
              <summary>
                Delivery estimate
                <ChevronDown />
              </summary>
              <form
                className="pieceDelivery"
                onSubmit={(e) => {
                  e.preventDefault();
                  void checkPincode();
                }}
              >
                <label htmlFor="pin">Delivery PIN</label>
                <div>
                  <input
                    id="pin"
                    required
                    pattern="[0-9]{6}"
                    inputMode="numeric"
                    maxLength={6}
                    value={pinInput}
                    onChange={(e) => {
                      setPinInput(e.target.value.replace(/\D/g, ''));
                      setDeliveryInfo(null);
                    }}
                  />
                  <button>Check</button>
                </div>
                <p role="status">{deliveryInfo?.message}</p>
              </form>
            </details>
            <details>
              <summary>
                Materials and disposal
                <ChevronDown />
              </summary>
              {materials
                .filter((m) => displayItems.some((i) => i.materialId === m.id))
                .map((m) => (
                  <p key={m.id}>
                    <Link href={'/materials#' + m.slug}>{m.name}</Link>
                    {m.verificationStatus !== 'verified'
                      ? ' · Review pending'
                      : ''}
                    <br />
                    {m.useGuidance} {m.disposalGuidance}
                  </p>
                ))}
            </details>
          </div>
        </div>
      </div>
    </div>
  );
}
