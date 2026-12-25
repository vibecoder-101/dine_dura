'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';

interface HeroSlide {
  id: string;
  label: string;
  video: string;
  poster: string;
  eyebrow: string;
  line1: string;
  line2: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  objectPos?: string;
  recommended: {
    badge: string;
    title: string;
    meta: string;
    image: string;
    href: string;
  };
}

const SLIDES: HeroSlide[] = [
  {
    id: '01',
    label: 'Areca leaf',
    video: '/videos/hero-areca.mp4',
    poster: '/images/editorial/hero-areca.jpg',
    eyebrow: 'Plant-based tableware',
    line1: 'Gather around',
    line2: 'a greener table.',
    subtitle:
      'Tableware made from sugarcane fibre and fallen palm leaves. Choose a ready-to-serve pack for your next gathering.',
    ctaLabel: 'Shop packages',
    ctaHref: '/packs',
    objectPos: 'center 50%',
    recommended: {
      badge: 'Best seller · Areca',
      title: 'DD MEAL ELITE PARTY PACK',
      meta: '15 guests · ₹1,549',
      image: '/images/sets/meal-elite.webp',
      href: '/pack/dd-meal-pack?variant=DD-MEL-ELT-15',
    },
  },
  {
    id: '02',
    label: 'Sugarcane',
    video: '/videos/hero-sugarcane.mp4',
    poster: '/images/editorial/hero-sugarcane.jpg',
    eyebrow: 'Field to table · Bagasse',
    line1: 'Grown in the field.',
    line2: 'Made for the table.',
    subtitle:
      'Pressed from natural sugarcane residue left after harvest into sturdy meal trays, dinner plates and bowls.',
    ctaLabel: 'Explore materials',
    ctaHref: '/materials',
    objectPos: 'center 55%',
    recommended: {
      badge: 'Best seller · Bagasse',
      title: 'DD TRAVEL PACK',
      meta: '4 guests · ₹149',
      image: '/images/sets/travel-3ct.webp',
      href: '/pack/dd-travel-pack?variant=DD-TRV-4-3CT',
    },
  },
  {
    id: '03',
    label: 'Wood cutlery',
    video: '/videos/hero-cutlery.mp4',
    poster: '/images/editorial/hero-cutlery.jpg',
    eyebrow: 'Cutlery & natural finish',
    line1: 'Natural fibre.',
    line2: 'Thoughtful finish.',
    subtitle:
      'Smooth 140mm wooden spoons and forks paired with soft napkins — sturdy enough for curries, starters and desserts.',
    ctaLabel: 'Browse products',
    ctaHref: '/products',
    objectPos: 'center 50%',
    recommended: {
      badge: 'Popular pick · Party',
      title: 'DD SNACKS CLASSIC PARTY PACK',
      meta: '15 / 25 guests · From ₹599',
      image: '/images/sets/snacks-classic.webp',
      href: '/pack/dd-snacks-pack?variant=DD-SNK-CLS-15',
    },
  },
  {
    id: '04',
    label: 'Complete packs',
    video: '/videos/hero-table.mp4',
    poster: '/images/editorial/hero-table.jpg',
    eyebrow: 'Occasion-ready bundles',
    line1: 'Every plate counted.',
    line2: 'Cleanup included.',
    subtitle:
      'Exact tableware counts for 1 to 250 guests — with a waste bag packed inside every single box.',
    ctaLabel: 'Build a custom pack',
    ctaHref: '/build-your-pack',
    objectPos: 'center 50%',
    recommended: {
      badge: 'Best seller · Eco Fusion',
      title: 'DD MEAL ECO FUSION PARTY PACK',
      meta: '15 guests · ₹1,399',
      image: '/images/sets/meal-mixed.webp',
      href: '/pack/dd-meal-pack?variant=DD-MEL-MIX-15',
    },
  },
];

const ROTATE_MS = 7000;

const motionQuery = '(prefers-reduced-motion: reduce)';

function subscribeToMotion(onChange: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

export function HeroShowcase({
  featured,
}: {
  featured?: { slug: string; guests: string; price: string };
}) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(motionQuery).matches,
    () => false,
  );
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    if (paused || reducedMotion) return;
    const timer = window.setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [paused, reducedMotion, active]);

  useEffect(() => {
    videoRefs.current.forEach((vid, idx) => {
      if (!vid) return;
      if (idx === active && !paused && !reducedMotion) {
        try {
          vid.currentTime = 0;
        } catch {
          // ignore if metadata isn't ready yet
        }
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    });
  }, [active, paused, reducedMotion]);

  const slide = SLIDES[active];
  const rec = slide.recommended;
  void featured;

  return (
    <section className="canopy gardenHero heroCarousel">
      {SLIDES.map((s, idx) => {
        const isCurrent = idx === active;
        return (
          <div
            key={s.id}
            className={`heroLayer ${isCurrent ? 'isActive' : ''}`}
            aria-hidden={!isCurrent}
          >
            <Image
              fill
              unoptimized
              loading="eager"
              src={s.poster}
              alt=""
              className="heroPoster"
              style={{ objectPosition: s.objectPos }}
            />
            {!reducedMotion && (
              <video
                ref={(el) => {
                  videoRefs.current[idx] = el;
                }}
                className="heroVideo"
                src={s.video}
                poster={s.poster}
                muted
                playsInline
                loop
                preload={idx === 0 ? 'auto' : 'metadata'}
                style={{ objectPosition: s.objectPos }}
              />
            )}
          </div>
        );
      })}

      {/* Clean top-right video pause/play control (no 3D button) */}
      <div className="heroTopBar">
        <button
          type="button"
          className="filmToggleBtn"
          aria-label={paused ? 'Play background videos' : 'Pause background videos'}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? <Play size={16} /> : <Pause size={16} />}
        </button>
      </div>

      {/* Synced left quote block */}
      <div className="intro heroQuoteWrap">
        <div key={slide.id} className="heroQuote" aria-live="polite">
          <span className="eyeline">{slide.eyebrow}</span>
          <h1>
            {slide.line1}
            <br />
            <em>{slide.line2}</em>
          </h1>
          <p>{slide.subtitle}</p>
          <div className="heroActions">
            <Link href={slide.ctaHref} className="btn btn-light btn-lg">
              {slide.ctaLabel} <ArrowRight size={18} />
            </Link>
            <a href="#occasions" className="link makingLink">
              Shop by occasion <ArrowRight size={16} />
            </a>
          </div>
        </div>

        {/* 01 / 02 / 03 / 04 slide selector with progress bar */}
        <div className="heroDots" role="tablist" aria-label="Hero scenes">
          {SLIDES.map((s, idx) => {
            const isActive = idx === active;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`heroDotBtn ${isActive ? 'active' : ''}`}
                onClick={() => setActive(idx)}
              >
                <span className="heroDotMeta">
                  <span className="heroDotNum">{s.id}</span>
                  <span className="heroDotLabel">{s.label}</span>
                </span>
                <span className="heroDotTrack">
                  <span
                    key={isActive ? `${s.id}-${paused}` : s.id}
                    className={`heroDotFill ${isActive && !paused && !reducedMotion ? 'animating' : ''}`}
                    style={
                      isActive && (paused || reducedMotion)
                        ? { transform: 'scaleX(1)' }
                        : undefined
                    }
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dynamic Best-Selling Recommendation Card synced to the active hero slide */}
      <Link
        key={rec.href}
        className="heroPick heroPickDynamic"
        href={rec.href}
        aria-live="polite"
      >
        <div className="pickPhoto pickPhotoStudio">
          <Image width={135} height={149} src={rec.image} alt={rec.title} />
        </div>
        <div>
          <b className="pickBadge">{rec.badge}</b>
          <span>{rec.title}</span>
          <small>{rec.meta}</small>
        </div>
        <ArrowUpRight size={20} />
      </Link>
    </section>
  );
}
