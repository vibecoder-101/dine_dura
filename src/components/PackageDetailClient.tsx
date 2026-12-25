'use client';

import { deliveryBox } from '@/lib/packaging';
import Image from 'next/image';
import { Gallery } from './PieceDetail';
import {
  descriptions,
  guestSetting,
  packPoster,
  packView,
  settingImage,
  studioPiece,
} from '@/lib/studio';
import { shopLabel, shopName } from '@/lib/catalogNames';
import type { PublicProduct } from '@/lib/publicProduct';
import { useEffect, useRef, useState } from 'react';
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
import { customerText } from '@/lib/customerCopy';
import { formatINR } from '@/lib/domain';
import { KineticCounter } from './MotionPrimitives';
import sel from './PackageDetailSelector.module.css';
import {
  ComputedPackageItem,
  Material,
  PackageTemplate,
  PackageVariant,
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

interface AddonItem extends PublicProduct {
  availableStock: number;
  material?: Material;
}

export function PackageDetailClient({
  pkg,
  addons,
  materials,
  initialVariantSku,
}: {
  pkg: EnrichedPackage;
  addons: AddonItem[];
  materials: Material[];
  initialVariantSku?: string;
}) {
  const { addItem, pincode, setPincode } = useCart();
  const contentsRef = useRef<HTMLDetailsElement>(null);

  const initialVariant = initialVariantSku
    ? pkg.variants.find(
        (v) => v.sku.toLowerCase() === initialVariantSku.toLowerCase()
      )
    : undefined;

  const [selectedVariantId, setSelectedVariantId] = useState(
    initialVariant?.id ?? pkg.variants[0]?.id,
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
  const setting = view ? settingImage(view) : pkg.studioImage;
  const poster = packPoster(pkg.occasionSlug, selectedVariant.edition);
  const packaging = deliveryBox(selectedVariant.id);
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

  const title = shopName(pkg.name);

  const handleAddToCart = () => {
    const linerLine = selectedVariant.breakdown.find((b) => b.isLiner);
    addItem({
      lineType: 'package',
      packageVariantId: selectedVariant.id,
      slug: pkg.slug,
      name: title,
      variantLabel: shopLabel(selectedVariant.label),
      servesCount: selectedVariant.servesCount,
      unitPrice: selectedVariant.basePrice,
      quantity: packCount,
      image: poster || packaging || setting,
      linerSummary: linerLine
        ? `${linerLine.quantityPerPack}× ${shopName(linerLine.name).toLowerCase()} in each pack`
        : 'Waste bag included',
      componentsPreview: selectedVariant.breakdown.map((b) => ({
        name: shopName(b.name),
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
            name: shopName(prod.name),
            variantLabel: `Extra · ${prod.sizeLabel}`,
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

  const settingSummary = guestSetting(selectedVariant);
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
            key={poster || packaging || setting}
            poster={poster}
            wide
            name={title}
            image={setting}
            packaging={packaging}
            caption="Illustration of one place setting. Napkins and waste bags are not shown."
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
            {settingSummary && (
              <div className={sel.setting}>
                <div>
                  <strong>For each guest</strong>
                  <button
                    type="button"
                    onClick={() => {
                      const contents = contentsRef.current;
                      if (!contents) return;
                      contents.open = true;
                      contents.querySelector('summary')?.focus({ preventScroll: true });
                      contents.scrollIntoView({ block: 'start' });
                    }}
                  >
                    See all items <ChevronDown size={15} />
                  </button>
                </div>
                <p aria-live="polite">{settingSummary}</p>
              </div>
            )}
            <div className="unitCost">
              <strong>{formatINR(selectedVariant.basePrice)}</strong> per pack
              <span>Excludes GST and delivery</span>
            </div>
            {pkg.variants.length > 1 && (() => {
              const getStyleInfo = (v: EnrichedVariant) => {
                const raw = (v.edition || v.label).toLowerCase();
                if (pkg.occasionSlug === 'travel') {
                  return raw.includes('circular') || raw.includes('round')
                    ? {
                        key: 'circular',
                        title: 'Round plate and bowl',
                        subtitle: '10 inch plate, 180 ml bowl',
                        order: 1,
                      }
                    : {
                        key: '3ct',
                        title: 'Meal tray',
                        subtitle: '10 inch, 3 compartments',
                        order: 0,
                      };
                }
                if (pkg.occasionSlug === 'snacks') {
                  return raw.includes('elite')
                    ? {
                        key: 'elite',
                        title: 'Elite',
                        subtitle: 'Areca palm leaf',
                        order: 1,
                      }
                    : {
                        key: 'classic',
                        title: 'Classic',
                        subtitle: 'Sugarcane',
                        order: 0,
                      };
                }
                if (pkg.occasionSlug === 'meal') {
                  if (raw.includes('elite'))
                    return {
                      key: 'elite',
                      title: 'Elite',
                      subtitle: 'Areca palm leaf',
                      order: 2,
                    };
                  if (raw.includes('mixed') || raw.includes('fusion'))
                    return {
                      key: 'mixed',
                      title: 'Mixed',
                      subtitle: 'Areca and sugarcane',
                      order: 1,
                    };
                  return {
                    key: 'classic',
                    title: 'Classic',
                    subtitle: 'Sugarcane',
                    order: 0,
                  };
                }
                return {
                  key: 'standard',
                  title: v.edition || title,
                  subtitle: v.materialSummary
                    .replace(/\s*\(Provisional\)/gi, '')
                    .split('+')[0]
                    .trim(),
                  order: 0,
                };
              };

              const styleGroups = new Map<
                string,
                {
                  key: string;
                  title: string;
                  subtitle: string;
                  thumb: string;
                  order: number;
                  variants: EnrichedVariant[];
                }
              >();

              for (const v of pkg.variants) {
                const info = getStyleInfo(v);
                const thumb = packPoster(pkg.occasionSlug, v.edition) || setting;
                const existing = styleGroups.get(info.key);
                if (existing) {
                  existing.variants.push(v);
                } else {
                  styleGroups.set(info.key, {
                    key: info.key,
                    title: info.title,
                    subtitle: info.subtitle,
                    thumb,
                    order: info.order,
                    variants: [v],
                  });
                }
              }

              const orderedStyles = [...styleGroups.values()].sort(
                (a, b) => a.order - b.order,
              );
              const hasMultipleStyles = orderedStyles.length > 1;
              const activeStyleKey = getStyleInfo(selectedVariant).key;
              const activeStyleGroup =
                orderedStyles.find((g) => g.key === activeStyleKey) ??
                orderedStyles[0];
              const allGuestCounts = [
                ...new Set(pkg.variants.map((v) => v.servesCount)),
              ].sort((a, b) => a - b);
              const hasMultipleSizes = allGuestCounts.length > 1;

              const selectVariant = (next: EnrichedVariant) => {
                setSelectedVariantId(next.id);
                setPackCount(1);
                setAddedToast(false);
              };

              return (
                <div className={sel.wrapper}>
                  {hasMultipleStyles && (
                    <div className={sel.step}>
                      <div className={sel.stepHeader}>
                        <span className={sel.stepLabel}>
                          <span className={sel.stepNum}>1</span>
                          Choose a style
                        </span>
                        <span className={sel.stepHint}>
                          {pkg.occasionSlug === 'travel'
                            ? 'Both serve 4 guests'
                            : 'Choose your tableware material'}
                        </span>
                      </div>
                      <div
                        className={`${sel.styleGrid} ${
                          orderedStyles.length === 3 ? sel.styleGridThree : ''
                        }`}
                        role="radiogroup"
                        aria-label="Choose pack style"
                      >
                        {orderedStyles.map((group) => {
                          const isActive = group.key === activeStyleGroup.key;
                          const matchingGuest = group.variants.find(
                            (v) => v.servesCount === selectedVariant.servesCount,
                          );
                          const targetVariant =
                            matchingGuest ??
                            [...group.variants].sort(
                              (a, b) => a.servesCount - b.servesCount,
                            )[0];
                          return (
                            <button
                              key={group.key}
                              type="button"
                              role="radio"
                              aria-checked={isActive}
                              className={`${sel.styleCard} ${
                                isActive ? sel.styleCardActive : ''
                              }`}
                              onClick={() => selectVariant(targetVariant)}
                            >
                              <span className={sel.styleThumb}>
                                <Image
                                  src={group.thumb}
                                  alt=""
                                  fill
                                  sizes="(min-width: 960px) 150px, 30vw"
                                />
                              </span>
                              <span className={sel.styleCopy}>
                                <strong>{group.title}</strong>
                                <span>{group.subtitle}</span>
                              </span>
                              {isActive && (
                                <span
                                  className={sel.checkBadge}
                                  aria-hidden="true"
                                >
                                  <Check size={11} strokeWidth={3} />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {hasMultipleSizes && (
                    <div className={sel.step}>
                      <div className={sel.stepHeader}>
                        <span className={sel.stepLabel}>
                          {hasMultipleStyles && (
                            <span className={sel.stepNum}>2</span>
                          )}
                          Guest count
                        </span>
                        <span className={sel.stepHint}>
                          Price shown per pack
                        </span>
                      </div>
                      <div
                        className={sel.sizeGrid}
                        role="radiogroup"
                        aria-label="Serving size"
                      >
                        {allGuestCounts.map((count) => {
                          const variantForSize = activeStyleGroup.variants.find(
                            (v) => v.servesCount === count,
                          );
                          const isActive =
                            selectedVariant.servesCount === count &&
                            Boolean(variantForSize);
                          const isDisabled = !variantForSize;
                          const perGuest = variantForSize
                            ? Math.round(variantForSize.basePrice / count)
                            : null;
                          const soldOut =
                            variantForSize && !variantForSize.maxAvailablePacks;
                          return (
                            <button
                              key={count}
                              type="button"
                              role="radio"
                              disabled={isDisabled}
                              aria-checked={isActive}
                              title={
                                isDisabled
                                  ? `${count} guests not yet available in ${activeStyleGroup.title}`
                                  : undefined
                              }
                              className={`${sel.sizeCard} ${
                                isActive ? sel.sizeCardActive : ''
                              } ${isDisabled ? sel.sizeCardDisabled : ''}`}
                              onClick={() =>
                                variantForSize && selectVariant(variantForSize)
                              }
                            >
                              <span className={sel.sizeTopRow}>
                                <span>{count} guests</span>
                                {variantForSize && (
                                  <span className={sel.sizePrice}>
                                    {formatINR(variantForSize.basePrice)}
                                  </span>
                                )}
                              </span>
                              <span className={sel.sizeSub}>
                                {isDisabled
                                  ? 'Unavailable in this style'
                                  : soldOut
                                    ? 'Sold out'
                                    : `${formatINR(perGuest!)} / guest`}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
            {hasAreca && (
              <p className="materialCaution">
                Food-contact testing is not yet complete for the areca pieces in
                this pack.{' '}
                <Link href="/materials#areca-palm-leaf">
                  Read the areca safety note
                </Link>
              </p>
            )}
            <div className="qtyHeader">
              <label htmlFor="qty">Number of packs</label>
              <span>
                Serves <KineticCounter value={totalGuests} />{' '}
                {totalGuests === 1 ? 'guest' : 'guests'}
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
                className="btn btn-primary btn-lg buyPiece"
                disabled={
                  outOfStock ||
                  packCount > maxPacks ||
                  quoteData?.stockSufficient === false
                }
                onClick={handleAddToCart}
              >
                <ShoppingBag size={18} />
                {outOfStock ? (
                  'Sold out'
                ) : (
                  <>
                    Add to cart &middot;{' '}
                    <KineticCounter
                      value={formatINR(
                        packCount * selectedVariant.basePrice + extraCost,
                      )}
                    />
                  </>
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
            <details open ref={contentsRef} className={sel.contents}>
              <summary>
                Contents of {packCount} {packCount === 1 ? 'pack' : 'packs'} <ChevronDown />
              </summary>
              {displayItems.map((item) => {
                const a = addons.find((a) => a.id === item.productVariantId);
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
                        {shopName(item.name)}
                      </Link>
                    ) : (
                      shopName(item.name)
                    )}
                    <span>&times; {item.totalQuantity}</span>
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
                      {shopName(a.name)}
                      <br />
                      {formatINR(a.unitPrice)} per {a.unitLabel}
                    </div>
                    <div className="pieceStepper">
                      <button
                        aria-label={'Remove five of ' + shopName(a.name)}
                        disabled={!qty}
                        onClick={() => adjust(-5)}
                      >
                        <Minus size={15} />
                      </button>
                      {qty}
                      <button
                        aria-label={'Add five of ' + shopName(a.name)}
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
                    <Link href={'/materials#' + m.slug}>{shopName(m.name)}</Link>
                    {m.verificationStatus !== 'verified'
                      ? ' · Some details not yet confirmed'
                      : ''}
                    <br />
                    {customerText(m.useGuidance)}{' '}
                    {customerText(m.disposalGuidance)}
                  </p>
                ))}
            </details>
          </div>
        </div>
      </div>
    </div>
  );
}
