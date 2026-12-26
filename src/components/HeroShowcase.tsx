'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import { EASE_SETTLE } from './MotionPrimitives';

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
  const heroRef = useRef<HTMLElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const backdropY = useTransform(scrollYProgress, [0, 1], [0, 44]);
  const backdropScale = useTransform(scrollYProgress, [0, 1], [1, 1.035]);
  const quoteY = useTransform(scrollYProgress, [0, 1], [0, -16]);
  const quoteOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.9]);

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
    <section ref={heroRef} className="canopy gardenHero heroCarousel">
      <motion.div
        className={
          reducedMotion
            ? 'pointer-events-none absolute inset-0 -z-[2]'
            : 'pointer-events-none absolute -top-12 inset-x-0 bottom-0 -z-[2]'
        }
        style={
          reducedMotion
            ? undefined
            : { y: backdropY, scale: backdropScale }
        }
      >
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
      </motion.div>

      {/* Clean top-right video pause/play control (no 3D button) */}
      <div className="heroTopBar">
        <motion.button
          type="button"
          className="filmToggleBtn"
          aria-label={paused ? 'Play background videos' : 'Pause background videos'}
          whileTap={{ scale: 0.94 }}
          transition={{ duration: 0.14, ease: EASE_SETTLE }}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? <Play size={16} /> : <Pause size={16} />}
        </motion.button>
      </div>

      {/* Synced left quote block */}
      <motion.div
        className="intro heroQuoteWrap"
        style={reducedMotion ? undefined : { y: quoteY, opacity: quoteOpacity }}
      >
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

        {/* Slide selector with progress bar */}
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
      </motion.div>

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
