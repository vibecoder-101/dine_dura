'use client';

import {
  type CSSProperties,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { HomePack } from '@/lib/homePacks';
import s from './PackOpener.module.css';

const pictureSizes = '(max-width: 1000px) 100vw, 54vw';

const DESKTOP_SCRUB_QUERY = '(min-width: 1024px) and (pointer: fine)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** Calm, overdamped botanical spring — zero bounce, smooth trackpad/wheel glide. */
const SPRING_RAIL = { stiffness: 150, damping: 30, mass: 0.45 } as const;

/** Scroll window relative to viewport height while the shelf remains visible beneath the header. */
const SCRUB_START_VH = 0.95;
const SCRUB_END_VH = 0.14;

function subscribeMedia(query: string, onChange: () => void) {
  const mql = window.matchMedia(query);
  mql.addEventListener('change', onChange);
  return () => mql.removeEventListener('change', onChange);
}
const subscribeDesktop = (cb: () => void) =>
  subscribeMedia(DESKTOP_SCRUB_QUERY, cb);
const getDesktop = () => window.matchMedia(DESKTOP_SCRUB_QUERY).matches;
const subscribeReduced = (cb: () => void) =>
  subscribeMedia(REDUCED_MOTION_QUERY, cb);
const getReduced = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;
const getServerFalse = () => false;

const glide = () =>
  window.matchMedia(REDUCED_MOTION_QUERY).matches ? 'instant' : 'smooth';

/** Pick a poster to see that pack, what is in it and what it costs. */
export function PackOpener({ packs }: { packs: HomePack[] }) {
  const [active, setActive] = useState(0);
  const [guests, setGuests] = useState(0);
  const pack = packs[active] ?? packs[0];
  const option = pack.sizes.find((o) => o.guests === guests) ?? pack.sizes[0];

  // SSR-safe environment checks so hydration matches and React 19 lint stays clean.
  const desktopScrub = useSyncExternalStore(
    subscribeDesktop,
    getDesktop,
    getServerFalse,
  );
  const reducedMotion = useSyncExternalStore(
    subscribeReduced,
    getReduced,
    getServerFalse,
  );
  const scrub = desktopScrub && !reducedMotion;

  // The last photo stays in place until the next one has loaded.
  const [layers, setLayers] = useState([
    { id: 0, src: pack.scene, ready: true },
  ]);
  const top = layers[layers.length - 1];
  /** Fetched while a pack is only being pointed at, so it opens at once. */
  const [ahead, setAhead] = useState('');
  const [edge, setEdge] = useState({ start: true, end: false });
  const [hasOverflow, setHasOverflow] = useState(false);

  const openerRef = useRef<HTMLElement>(null);
  const stage = useRef<HTMLElement>(null);
  const shelfRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);

  // Scroll-linked horizontal rail transform (desktop fine-pointer, motion allowed).
  const maxScrollMv = useMotionValue(0);
  const nativeProgress = useMotionValue(0);
  const { scrollYProgress } = useScroll({
    target: shelfRef,
    offset: ['start 95%', 'start 14%'],
  });
  const rawX = useTransform<number, number>(
    [scrollYProgress, maxScrollMv],
    ([p, max]) =>
      max <= 0 ? 0 : -Math.max(0, Math.min(1, p)) * max,
  );
  const railX = useSpring(rawX, SPRING_RAIL);
  const railTransform = useTransform(
    railX,
    (v) => `translate3d(${v.toFixed(2)}px, 0, 0)`,
  );
  const smoothProgress = useSpring(scrollYProgress, SPRING_RAIL);

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    if (!scrub) return;
    const max = maxScrollMv.get();
    const start = p <= 0.01;
    const end = max <= 1 || p >= 0.99;
    setEdge((prev) =>
      prev.start === start && prev.end === end ? prev : { start, end },
    );
  });

  // Dynamically measure exact overflow width so the rail finishes flush on the last card.
  useEffect(() => {
    const viewport = viewportRef.current;
    const rail = railRef.current;
    if (!viewport || !rail) return;

    let cancelled = false;
    if (!scrub) {
      rail.style.transform = '';
    }

    const measure = () => {
      if (cancelled) return;
      const max = Math.max(0, Math.ceil(rail.scrollWidth - viewport.clientWidth));
      maxScrollMv.set(max);
      setHasOverflow(max > 1);
      if (scrub) {
        const p = scrollYProgress.get();
        const start = p <= 0.01;
        const end = max <= 1 || p >= 0.99;
        setEdge((prev) =>
          prev.start === start && prev.end === end ? prev : { start, end },
        );
      } else {
        const left = viewport.scrollLeft;
        nativeProgress.set(max > 0 ? Math.max(0, Math.min(1, left / max)) : 0);
        const start = left < 8;
        const end = max <= 1 || left >= max - 8;
        setEdge((prev) =>
          prev.start === start && prev.end === end ? prev : { start, end },
        );
      }
    };

    const raf = requestAnimationFrame(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(viewport);
    ro.observe(rail);
    window.addEventListener('load', measure);
    document.fonts?.ready.then(measure).catch(() => {});

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('load', measure);
    };
  }, [scrub, packs.length, maxScrollMv, nativeProgress, scrollYProgress]);

  function getTrackSpan() {
    return (SCRUB_START_VH - SCRUB_END_VH) * window.innerHeight;
  }

  function revealPosterInScrub(el: HTMLButtonElement) {
    const max = maxScrollMv.get();
    const viewport = viewportRef.current;
    if (!scrub || !viewport || max <= 0) return;
    const vRect = viewport.getBoundingClientRect();
    const cRect = el.getBoundingClientRect();
    const edgePad =
      parseFloat(
        getComputedStyle(openerRef.current ?? viewport).getPropertyValue(
          '--edge',
        ),
      ) || 24;
    const leftBound = vRect.left + edgePad;
    const rightBound = vRect.right - edgePad;
    let deltaX = 0;
    if (cRect.left < leftBound) deltaX = cRect.left - leftBound;
    else if (cRect.right > rightBound) deltaX = cRect.right - rightBound;
    if (deltaX !== 0) {
      window.scrollBy({
        top: deltaX * (getTrackSpan() / max),
        behavior: glide(),
      });
    }
  }

  function open(i: number) {
    const to = (i + packs.length) % packs.length;
    if (to === active) return;
    setActive(to);
    setLayers([
      ...layers.filter((l) => l.ready).slice(-1),
      { id: top.id + 1, src: packs[to].scene, ready: false },
    ]);
    const view = viewportRef.current;
    const card = railRef.current?.children[to] as HTMLElement | undefined;
    if (!scrub && view && card) {
      const vRect = view.getBoundingClientRect();
      const cRect = card.getBoundingClientRect();
      view.scrollTo({
        left:
          view.scrollLeft +
          (cRect.left - vRect.left) -
          (view.clientWidth - cRect.width) / 2,
        behavior: glide(),
      });
    }
  }

  function handleNativeScroll(row: HTMLDivElement) {
    const max = Math.max(0, row.scrollWidth - row.clientWidth);
    nativeProgress.set(max > 0 ? Math.max(0, Math.min(1, row.scrollLeft / max)) : 0);
    const start = row.scrollLeft < 8;
    const end = max <= 1 || row.scrollLeft >= max - 8;
    if (start !== edge.start || end !== edge.end) setEdge({ start, end });
  }

  function stepShelf(way: -1 | 1) {
    if (scrub) {
      window.scrollBy({
        top: way * Math.round(getTrackSpan() * 0.3),
        behavior: glide(),
      });
      return;
    }
    const view = viewportRef.current;
    if (view) {
      view.scrollBy({
        left: way * view.clientWidth * 0.7,
        behavior: glide(),
      });
    }
  }

  return (
    <section
      className={s.opener}
      ref={openerRef}
      aria-labelledby="open-a-pack"
    >
      <header className={s.head}>
        <h2 id="open-a-pack">
          One box, <em>the whole table</em>
        </h2>
        <p>Tableware for every guest, counted and packed together.</p>
      </header>

      <figure
        className={s.stage}
        ref={stage}
        onTouchStart={({ touches }) => {
          touch.current =
            touches.length === 1
              ? { x: touches[0].clientX, y: touches[0].clientY }
              : null;
        }}
        onTouchEnd={({ changedTouches }) => {
          if (!touch.current) return;
          const dx = changedTouches[0].clientX - touch.current.x;
          const dy = changedTouches[0].clientY - touch.current.y;
          touch.current = null;
          if (Math.abs(dx) > Math.max(48, 1.5 * Math.abs(dy)))
            open(active + (dx < 0 ? 1 : -1));
        }}
      >
        <div className={s.photo}>
          {layers.map((l) => (
            <Image
              key={l.id}
              src={l.src}
              alt={
                l === top
                  ? `Tableware from the ${pack.name}, set out to use`
                  : ''
              }
              width={1200}
              height={960}
              sizes={pictureSizes}
              data-ready={l.ready}
              data-first={l.id === 0}
              onLoad={() => arrived(l.id)}
              onError={() => arrived(l.id)}
              onAnimationEnd={() => {
                if (l === top) setLayers([l]);
              }}
            />
          ))}
        </div>
        <figcaption>Food and decorations are not included.</figcaption>
      </figure>

      <div className={s.pieces}>
        <h4 id="in-the-pack">In the pack</h4>
        <ul
          key={`${pack.key}-${option.guests}`}
          aria-labelledby="in-the-pack"
        >
          {option.pieces.map(({ name, count }, idx) => (
            <li
              key={name}
              style={{ '--i': idx } as CSSProperties}
            >
              <b>{count}</b> <span>{name}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className={s.info}>
        <div key={pack.key} className={s.infoTitle} aria-live="polite">
          <h3>{pack.name}</h3>
          <p>
            {pack.style
              ? `${pack.style}, ${pack.made.toLowerCase()}`
              : pack.made}
          </p>
        </div>
        <div className={s.sizes} role="group" aria-label="Guests">
          {pack.sizes.length === 1 ? (
            <span>For {option.guests} guests</span>
          ) : (
            pack.sizes.map((o) => (
              <button
                key={o.guests}
                type="button"
                aria-pressed={o === option}
                onClick={() => setGuests(o.guests)}
              >
                {o.guests} guests
              </button>
            ))
          )}
        </div>
        <div className={s.buy}>
          <p key={`${pack.key}-${option.guests}`} className={s.priceReadout}>
            <strong>{option.price}</strong>
            <span>about {option.perGuest} a guest</span>
          </p>
          <Link href={option.href} className="btn btn-primary btn-lg">
            View pack <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className={s.shelf} ref={shelfRef} data-scrub={scrub}>
        <div
          className={s.shelfViewport}
          ref={viewportRef}
          onScroll={
            scrub ? undefined : ({ currentTarget }) => handleNativeScroll(currentTarget)
          }
        >
          <motion.div
            className={s.posters}
            ref={railRef}
            role="group"
            aria-label="Choose a pack"
            style={scrub ? { transform: railTransform } : undefined}
          >
            {packs.map((p, i) => (
              <button
                key={p.key}
                type="button"
                aria-pressed={i === active}
                onPointerEnter={() => setAhead(p.scene)}
                onFocus={(e) => {
                  setAhead(p.scene);
                  revealPosterInScrub(e.currentTarget);
                }}
                onClick={() => {
                  open(i);
                  // Bring the box back only when scrolled off-screen so picking
                  // trailing packs never yanks the rail out from under the pointer.
                  const box = stage.current;
                  if (box && box.getBoundingClientRect().bottom < 160)
                    box.scrollIntoView({ behavior: glide(), block: 'start' });
                }}
              >
                <Image
                  src={p.poster ?? p.photo}
                  alt={p.style ? `${p.name}, ${p.style.toLowerCase()}` : p.name}
                  width={1197}
                  height={1315}
                  sizes="(max-width: 740px) 204px, (max-width: 1500px) 250px, 330px"
                />
                <span>
                  {p.sizes.map((o) => o.guests).join(' or ')} guests
                  <b>
                    {p.sizes.length > 1 && 'From '}
                    {p.sizes[0].price}
                  </b>
                </span>
              </button>
            ))}
          </motion.div>
        </div>

        <div
          className={s.progressTrack}
          data-visible={hasOverflow}
          aria-hidden="true"
        >
          <motion.div
            className={s.progressFill}
            style={{ scaleX: scrub ? smoothProgress : nativeProgress }}
          />
        </div>

        {([-1, 1] as const).map((way) => (
          <button
            key={way}
            type="button"
            className={s.arrow}
            data-way={way < 0 ? 'back' : 'on'}
            disabled={way < 0 ? edge.start : edge.end}
            aria-label={way < 0 ? 'Earlier packs' : 'More packs'}
            onClick={() => stepShelf(way)}
          >
            {way < 0 ? <ArrowLeft size={20} /> : <ArrowRight size={20} />}
          </button>
        ))}
      </div>

      {ahead && (
        <Image
          key={ahead}
          src={ahead}
          alt=""
          width={1200}
          height={960}
          sizes={pictureSizes}
          loading="eager"
          hidden
        />
      )}
    </section>
  );

  function arrived(id: number) {
    setLayers((all) => {
      const updated = all.map((l) =>
        l.id === id && !l.ready ? { ...l, ready: true } : l,
      );
      if (reducedMotion) {
        const hit = updated.find((l) => l.id === id);
        return hit ? [hit] : updated;
      }
      return updated;
    });
  }
}
