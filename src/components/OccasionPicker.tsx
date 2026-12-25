'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Backpack,
  Check,
  ChevronLeft,
  ChevronRight,
  Cookie,
  Flame,
  Leaf,
  PackageCheck,
  Recycle,
  ShieldCheck,
  Sparkles,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import { packView } from '@/lib/studio';
import {
  EASE_SETTLE,
  KineticCounter,
  Reveal,
  SPRING_SNAPPY,
  StaggerGroup,
  StaggerItem,
} from './MotionPrimitives';
import s from './OccasionPicker.module.css';

export type OccasionSlide = {
  src: string;
  alt: string;
  caption?: string;
};

export type OccasionContentItem = {
  label: string;
  qty: number;
  isLiner: boolean;
};

export type OccasionCapacityOption = {
  id: string;
  sku: string;
  guests: number;
  label: string;
  price: string;
  priceValue: number;
  contents: OccasionContentItem[];
  contentsSummary: string;
};

export type OccasionPackStyle = {
  id: string;
  title: string;
  subtitle: string;
  materialTag: string;
  image: string;
  slides: OccasionSlide[];
  isStudioFallback?: boolean;
  capacities: OccasionCapacityOption[];
};

export type OccasionPackData = {
  slug: string;
  occasion: string;
  guests: string;
  allGuestCounts: number[];
  price: string;
  styles: OccasionPackStyle[];
};

type Choice = {
  slug: string;
  shortTitle: string;
  image: string;
  pack?: OccasionPackData;
};

const OCCASION_META: Record<
  string,
  {
    sidebarDesc: string;
    eyebrow: string;
    headline: string;
    styleHeading: string;
    styleHint: string;
  }
> = {
  travel: {
    sidebarDesc: 'On-the-go meals for 4 guests',
    eyebrow: 'TRAVEL PACK',
    headline: 'Effortless dining on every journey.',
    styleHeading: 'Choose Your Pack Style',
    styleHint: 'Pick your preferred tray format',
  },
  prasad: {
    sidebarDesc: 'Ideal for 25 or 50 guests',
    eyebrow: 'PRASAD PACK',
    headline: 'Thoughtful sets for temple offerings.',
    styleHeading: "What's Inside This Pack",
    styleHint: 'Balanced for sweet & liquid prasad',
  },
  pooja: {
    sidebarDesc: 'Complete set for poojas & rituals',
    eyebrow: 'POOJA PACK',
    headline: 'Ceremonial tableware made effortless.',
    styleHeading: "What's Inside This Pack",
    styleHint: 'Coordinated Areca & bagasse set',
  },
  snacks: {
    sidebarDesc: 'Perfect for birthdays & casual gatherings',
    eyebrow: 'SNACKS PARTY',
    headline: 'Easy serving for birthdays & tea-time.',
    styleHeading: 'Choose Your Pack Style',
    styleHint: 'Choose bagasse or natural Areca',
  },
  meal: {
    sidebarDesc: 'Serve a full meal for 15 or 25 guests',
    eyebrow: 'MEAL PARTY',
    headline: 'A complete dining solution for gatherings.',
    styleHeading: 'Choose Your Pack Style',
    styleHint: 'Different materials for your serving style',
  },
};

function OccasionIcon({ slug, active }: { slug: string; active: boolean }) {
  const props = {
    size: 16,
    strokeWidth: active ? 2 : 1.7,
    className: s.occasionIcon,
    'aria-hidden': true as const,
  };
  switch (slug) {
    case 'travel':
      return <Backpack {...props} />;
    case 'prasad':
      return <Flame {...props} />;
    case 'pooja':
      return <Sparkles {...props} />;
    case 'snacks':
      return <Cookie {...props} />;
    default:
      return <UtensilsCrossed {...props} />;
  }
}

const SLIDE_INTERVAL_MS = 4500;

export function OccasionPicker({ choices }: { choices: Choice[] }) {
  // Default to Meal Party so visitors immediately experience the 3-style selector & auto-sliding photos
  const initialSlug =
    choices.find((c) => c.slug === 'meal')?.slug ?? choices[0]?.slug ?? '';

  const [selectedSlug, setSelectedSlug] = useState(initialSlug);
  const [selectedStyleByOcc, setSelectedStyleByOcc] = useState<
    Record<string, string>
  >({});
  const [selectedGuestsByKey, setSelectedGuestsByKey] = useState<
    Record<string, number>
  >({});
  const [viewMode, setViewMode] = useState<'experience' | 'contents'>(
    'experience',
  );
  const [slideIndex, setSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Subtle continuous scroll-linked parallax inside the hero banner
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const bannerParallaxY = useTransform(scrollYProgress, [0, 1], [-18, 18]);

  const current = choices.find((c) => c.slug === selectedSlug) ?? choices[0];
  const slug = current?.slug ?? '';
  const pack = current?.pack;
  const styles = pack?.styles ?? [];
  const activeStyleId = selectedStyleByOcc[slug] ?? styles[0]?.id;
  const activeStyle = styles.find((st) => st.id === activeStyleId) ?? styles[0];
  const slides = activeStyle?.slides ?? [];
  const hasMultipleSlides = slides.length > 1;
  const safeSlideIndex = slides.length ? slideIndex % slides.length : 0;
  const currentSlide = slides[safeSlideIndex];

  // Auto-slide when the selected pack style has more than 1 lifestyle photo
  useEffect(() => {
    if (viewMode !== 'experience' || !hasMultipleSlides || isPaused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [viewMode, hasMultipleSlides, isPaused, slides.length, slug, activeStyleId]);

  if (!current || !pack || !activeStyle) return null;

  const capacities = activeStyle.capacities;
  const guestKey = `${slug}::${activeStyle.id}`;
  const desiredGuests = selectedGuestsByKey[guestKey];
  const activeCapacity =
    capacities.find((cap) => cap.guests === desiredGuests) ?? capacities[0];

  const meta = OCCASION_META[slug] ?? {
    sidebarDesc: pack.guests,
    eyebrow: current.shortTitle.toUpperCase(),
    headline: `Complete ${current.shortTitle.toLowerCase()} essentials.`,
    styleHeading: 'Choose Your Pack Style',
    styleHint: 'Select your preferred edition',
  };

  const isStudioBanner =
    viewMode === 'experience' && Boolean(activeStyle.isStudioFallback);
  const allGuestCounts = pack.allGuestCounts.length
    ? pack.allGuestCounts
    : capacities.map((c) => c.guests);
  const isMultipleStyles = styles.length > 1;

  const targetHref = `/pack/${pack.slug}${activeCapacity ? `?variant=${encodeURIComponent(activeCapacity.sku)}` : ''}`;

  const handleSelectOccasion = (nextSlug: string) => {
    if (nextSlug === slug) return;
    setSelectedSlug(nextSlug);
    setSlideIndex(0);
    setViewMode('experience');
  };

  const handleSelectStyle = (styleId: string) => {
    setSelectedStyleByOcc((prev) => ({ ...prev, [slug]: styleId }));
    setSlideIndex(0);
  };

  const handleSelectGuests = (guests: number) => {
    setSelectedGuestsByKey((prev) => ({ ...prev, [guestKey]: guests }));
  };

  const stepSlide = (delta: number) => {
    if (!hasMultipleSlides) return;
    setSlideIndex((prev) => (prev + delta + slides.length) % slides.length);
  };

  const featureItems = [
    { icon: Leaf, label: 'Plant-based' },
    { icon: ShieldCheck, label: 'Sturdy build' },
    { icon: Recycle, label: 'Disposable' },
    { icon: Trash2, label: 'Waste bag included' },
  ];

  return (
    <section
      ref={sectionRef}
      className={s.section}
      id="occasions"
      aria-labelledby="occasion-heading"
    >
      <div className={s.inner}>
        <div className={s.topLinkBar}>
          <Link href="/packs" className="link">
            View all packs <ArrowUpRight size={16} strokeWidth={1.8} />
          </Link>
        </div>

        <div className={s.layout}>
          {/* Left Column: Title + Occasion Selector List */}
          <div className={s.leftCol}>
            <Reveal y={14}>
              <header className={s.sideHeader}>
                <span className={s.eyebrow}>OUR PACKS</span>
                <h2 id="occasion-heading" className={s.heading}>
                  Shop by Occasion
                </h2>
                <p className={s.subhead}>
                  Select an occasion to see curated tableware combinations, real
                  use cases and exact contents.
                </p>
              </header>
            </Reveal>

            <nav aria-label="Choose an occasion">
              <StaggerGroup className={s.sidebar} stagger={0.065} delayChildren={0.08}>
                {choices.map((c) => {
                  const isActive = c.slug === slug;
                  const thumb = packView(c.slug);
                  const occMeta = OCCASION_META[c.slug];
                  return (
                    <StaggerItem key={c.slug}>
                      <button
                        type="button"
                        aria-pressed={isActive}
                        aria-controls="occasion-preview"
                        className={`${s.occItem} ${isActive ? s.occItemActive : ''}`}
                        onClick={() => handleSelectOccasion(c.slug)}
                      >
                        <span className={s.occThumb}>
                          <Image
                            unoptimized
                            src={thumb ? `/images/atelier/${thumb}.webp` : c.image}
                            width={72}
                            height={72}
                            alt=""
                          />
                        </span>
                        <span className={s.occText}>
                          <span className={s.occTitleRow}>
                            <OccasionIcon slug={c.slug} active={isActive} />
                            <span className={s.occTitle}>{c.shortTitle}</span>
                          </span>
                          <span className={s.occDesc}>
                            {occMeta?.sidebarDesc || c.pack?.guests}
                          </span>
                        </span>
                        <span className={s.occPriceWrap}>
                          <span className={s.occPrice}>{c.pack?.price}</span>
                          <ChevronRight
                            size={16}
                            strokeWidth={isActive ? 2.2 : 1.7}
                            aria-hidden="true"
                          />
                        </span>
                      </button>
                    </StaggerItem>
                  );
                })}
              </StaggerGroup>
            </nav>
          </div>

          {/* Right Column: Elevated Preview Card with smooth scroll-in lift */}
          <motion.div
            id="occasion-preview"
            className={s.card}
            initial={{ opacity: 0, y: 36, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.72, delay: 0.08, ease: EASE_SETTLE }}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {/* 1. Top Banner: Dining Experience (Auto-sliding photos) | Pack Contents */}
            <div
              className={`${s.banner} ${
                viewMode === 'contents' || isStudioBanner
                  ? s.bannerLight
                  : s.bannerDark
              }`}
            >
              {/* Top-Right Mode Toggle */}
              <div
                className={`${s.modeToggle} ${
                  viewMode === 'contents' || isStudioBanner
                    ? s.modeToggleOnLight
                    : ''
                }`}
                role="group"
                aria-label="Preview view mode"
              >
                {(
                  [
                    { id: 'experience', label: 'Dining Experience' },
                    { id: 'contents', label: 'Pack Contents' },
                  ] as const
                ).map((mode) => {
                  const active = viewMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      aria-pressed={active}
                      className={`${s.modeBtn} ${active ? s.modeBtnActive : ''}`}
                      onClick={() => setViewMode(mode.id)}
                    >
                      {active && (
                        <motion.span
                          layoutId="occ-view-mode-pill"
                          transition={SPRING_SNAPPY}
                          className={s.modePillBg}
                          aria-hidden="true"
                        />
                      )}
                      <span className={s.modeLabel}>{mode.label}</span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                {viewMode === 'experience' ? (
                  <motion.div
                    key={`exp-${slug}-${activeStyle.id}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, ease: EASE_SETTLE }}
                    className={s.bannerInner}
                  >
                    {isStudioBanner ? (
                      <div className={s.studioBannerGrid}>
                        <div className={s.studioBannerCopy}>
                          <span className={s.bannerEyebrowDark}>
                            {meta.eyebrow} · {activeStyle.title.toUpperCase()}
                          </span>
                          <h3 className={s.bannerHeadlineDark}>
                            {meta.headline}
                          </h3>
                          <p className={s.studioNote}>
                            Studio pack view shown for exact accuracy — includes{' '}
                            {activeCapacity.contents.length} coordinated items.
                          </p>
                          <div className={s.featureRowDark}>
                            {featureItems.map(({ icon: Icon, label }) => (
                              <span key={label} className={s.featureBadgeDark}>
                                <Icon size={16} strokeWidth={1.6} />
                                <span>{label}</span>
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className={s.studioBannerVisual}>
                          <Image
                            src={activeStyle.image}
                            alt={currentSlide?.alt || activeStyle.title}
                            fill
                            unoptimized
                            sizes="(max-width: 960px) 100vw, 35vw"
                            className={s.studioBannerImg}
                          />
                        </div>
                      </div>
                    ) : (
                      <>
                        {/* Auto-sliding lifestyle background photo with subtle scroll parallax */}
                        <div className={s.slideStage}>
                          <motion.div
                            style={{ y: bannerParallaxY, scale: 1.07 }}
                            className="absolute inset-0 will-change-transform"
                          >
                            <AnimatePresence mode="wait">
                              <motion.div
                                key={currentSlide?.src}
                                initial={{ opacity: 0, scale: 1.035 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.65, ease: EASE_SETTLE }}
                                className={s.slideFrame}
                              >
                                <Image
                                  src={currentSlide?.src || activeStyle.image}
                                  alt={
                                    currentSlide?.alt ||
                                    `${current.shortTitle} — ${activeStyle.title}`
                                  }
                                  fill
                                  unoptimized
                                  priority={slug === initialSlug}
                                  sizes="(max-width: 960px) 100vw, 62vw"
                                  className={s.slideImg}
                                />
                              </motion.div>
                            </AnimatePresence>
                          </motion.div>
                          <div className={s.bannerScrim} aria-hidden="true" />
                        </div>

                        {/* Bottom-anchored minimal copy so 75%+ of the photo stays completely clear */}
                        <div className={s.bannerBottomBar}>
                          <div className={s.bannerContent}>
                            <span className={s.bannerEyebrow}>
                              {meta.eyebrow}
                              {isMultipleStyles
                                ? ` · ${activeStyle.title.toUpperCase()}`
                                : ''}
                            </span>
                            <h3 className={s.bannerHeadline}>{meta.headline}</h3>
                            <div className={s.featureRow}>
                              {featureItems.map(({ icon: Icon, label }) => (
                                <span key={label} className={s.featureBadge}>
                                  <Icon size={14} strokeWidth={1.8} />
                                  <span>{label}</span>
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Slide Controls & Progress Dots (only when style has >1 photo) */}
                          {hasMultipleSlides && (
                            <div className={s.slideControls}>
                              {currentSlide?.caption && (
                                <span className={s.slideCaption}>
                                  {currentSlide.caption}
                                </span>
                              )}
                              <div className={s.slideNavGroup}>
                                <button
                                  type="button"
                                  onClick={() => stepSlide(-1)}
                                  aria-label="Previous photo"
                                  className={s.slideArrow}
                                >
                                  <ChevronLeft size={14} />
                                </button>
                                <div
                                  className={s.slideDots}
                                  role="tablist"
                                  aria-label="Photo slides"
                                >
                                  {slides.map((sl, idx) => {
                                    const activeDot = idx === safeSlideIndex;
                                    return (
                                      <button
                                        key={sl.src}
                                        type="button"
                                        role="tab"
                                        aria-selected={activeDot}
                                        aria-label={`View photo ${idx + 1}: ${sl.caption || sl.alt}`}
                                        className={`${s.slideDot} ${
                                          activeDot ? s.slideDotActive : ''
                                        }`}
                                        onClick={() => setSlideIndex(idx)}
                                      >
                                        {activeDot && !isPaused && (
                                          <motion.span
                                            key={`prog-${slug}-${activeStyle.id}-${safeSlideIndex}`}
                                            className={s.slideDotProgress}
                                            initial={{ scaleX: 0 }}
                                            animate={{ scaleX: 1 }}
                                            transition={{
                                              duration: SLIDE_INTERVAL_MS / 1000,
                                              ease: 'linear',
                                            }}
                                          />
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => stepSlide(1)}
                                  aria-label="Next photo"
                                  className={s.slideArrow}
                                >
                                  <ChevronRight size={14} />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key={`cnt-${slug}-${activeStyle.id}-${activeCapacity.id}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.28, ease: EASE_SETTLE }}
                    className={s.contentsBanner}
                  >
                    <div className={s.contentsVisual}>
                      <Image
                        src={activeStyle.image}
                        alt={`${current.shortTitle} ${activeStyle.title} exact pack contents`}
                        fill
                        unoptimized
                        sizes="(max-width: 960px) 100vw, 32vw"
                        className={s.contentsImg}
                      />
                    </div>
                    <div className={s.contentsDetails}>
                      <span className={s.bannerEyebrowDark}>
                        <PackageCheck size={13} aria-hidden="true" />
                        EXACT CONTENTS · {activeCapacity.label.toUpperCase()}
                      </span>
                      <h3 className={s.contentsTitle}>
                        {current.shortTitle} — {activeStyle.title}
                      </h3>
                      <ul className={s.contentsList}>
                        {activeCapacity.contents.map((item) => (
                          <li
                            key={`${item.label}-${item.qty}`}
                            className={item.isLiner ? s.linerRow : undefined}
                          >
                            <span className={s.itemQty}>{item.qty}×</span>
                            <span>{item.label}</span>
                            {item.isLiner && (
                              <span className={s.linerChip}>Included</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 2. Sleek Single-Row Horizontal Action Dock beneath the full-size photo */}
            <div className={s.dock}>
              {/* Zone A: Pack Style Switcher (or compact items summary for single-style packs) */}
              <div className={s.dockStyleZone}>
                <span className={s.dockLabel}>
                  {isMultipleStyles ? 'PACK STYLE' : "WHAT'S INSIDE"}
                </span>

                {isMultipleStyles ? (
                  <div
                    className={s.dockStyleRow}
                    role="radiogroup"
                    aria-label={`${current.shortTitle} pack styles`}
                  >
                    {styles.map((style) => {
                      const isSelected = style.id === activeStyle.id;
                      const photoCount = style.isStudioFallback
                        ? 0
                        : style.slides.length;
                      return (
                        <button
                          key={style.id}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          className={`${s.dockStyleChip} ${
                            isSelected ? s.dockStyleChipActive : ''
                          }`}
                          onClick={() => handleSelectStyle(style.id)}
                        >
                          <span className={s.dockThumb}>
                            <Image
                              src={style.image}
                              alt=""
                              fill
                              unoptimized
                              sizes="44px"
                              className={s.styleThumbImg}
                            />
                            {isSelected && (
                              <motion.span
                                layoutId={`occ-style-check-${slug}`}
                                transition={SPRING_SNAPPY}
                                className={s.dockCheck}
                                aria-hidden="true"
                              >
                                <Check size={9} strokeWidth={3.2} />
                              </motion.span>
                            )}
                          </span>
                          <span className={s.dockStyleText}>
                            <strong>{style.title}</strong>
                            <small>
                              {photoCount > 1
                                ? `${photoCount} photos`
                                : style.materialTag
                                    .replace('Sugarcane ', '')
                                    .replace(' Palm-Leaf', '')}
                            </small>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className={s.dockSingleRow}>
                    <span className={s.dockThumb}>
                      <Image
                        src={activeStyle.image}
                        alt=""
                        fill
                        unoptimized
                        sizes="52px"
                        className={s.styleThumbImg}
                      />
                    </span>
                    <div className={s.dockItemPills}>
                      {activeCapacity.contents.slice(0, 5).map((item) => (
                        <span
                          key={item.label}
                          className={`${s.dockMiniPill} ${
                            item.isLiner ? s.itemChipLiner : ''
                          }`}
                        >
                          {item.qty}× {item.label}
                        </span>
                      ))}
                      {activeCapacity.contents.length > 5 && (
                        <button
                          type="button"
                          className={s.dockMoreLink}
                          onClick={() => setViewMode('contents')}
                        >
                          +{activeCapacity.contents.length - 5} more
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <span className={s.dockDivider} aria-hidden="true" />

              {/* Zone B: Serving Capacity */}
              <div className={s.dockSizeZone}>
                <span className={s.dockLabel}>GUESTS</span>
                <div
                  className={s.capacityPills}
                  role="group"
                  aria-label="Serving capacity"
                >
                  {allGuestCounts.map((count) => {
                    const availableCap = capacities.find(
                      (cap) => cap.guests === count,
                    );
                    const isSelected = activeCapacity.guests === count;
                    const isDisabled = !availableCap;
                    return (
                      <button
                        key={count}
                        type="button"
                        disabled={isDisabled}
                        aria-pressed={isSelected}
                        title={
                          isDisabled
                            ? `${count} Guests currently available in Classic Bagasse`
                            : undefined
                        }
                        className={`chip ${
                          isDisabled ? 'cursor-not-allowed border-dashed opacity-50' : ''
                        }`}
                        onClick={() => availableCap && handleSelectGuests(count)}
                      >
                        {count}
                      </button>
                    );
                  })}
                </div>
              </div>

              <span className={s.dockDivider} aria-hidden="true" />

              {/* Zone C: Live Price & Primary CTA */}
              <div className={s.dockActionZone}>
                <div className={s.priceBlock}>
                  <span className={s.priceHint}>
                    {capacities.length > 1 ? 'Pack price' : 'From'}
                  </span>
                  <strong className={s.bigPrice}>
                    <KineticCounter value={activeCapacity.price} />
                  </strong>
                </div>
                <Link href={targetHref} className="btn btn-primary">
                  View details <ArrowRight size={15} strokeWidth={2.2} />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
