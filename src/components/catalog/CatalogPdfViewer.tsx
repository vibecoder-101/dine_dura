'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Download,
  ExternalLink,
  Rows3,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { EASE_SETTLE } from '@/components/MotionPrimitives';
import s from './CatalogPdfViewer.module.css';

export type PdfPageEntry = {
  src: string;
  label: string;
};

type ViewLayout = 'flip' | 'scroll';

export function CatalogPdfViewer({
  pages,
  pdfUrl,
  editionLabel,
}: {
  pages: PdfPageEntry[];
  pdfUrl: string;
  editionLabel: string;
}) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [layout, setLayout] = useState<ViewLayout>('flip');
  const [zoomed, setZoomed] = useState(false);
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);

  const count = pages.length;
  const safeIndex = Math.min(index, count - 1);
  const active = pages[safeIndex];

  function go(next: number) {
    const clamped = Math.max(0, Math.min(count - 1, next));
    if (clamped === safeIndex) return;
    setDir(clamped > safeIndex ? 1 : -1);
    setIndex(clamped);
    setZoomed(false);
    // Keep active thumbnail smoothly centered in strip.
    const strip = thumbsRef.current;
    const btn = strip?.children[clamped] as HTMLElement | undefined;
    if (strip && btn) {
      const target = btn.offsetLeft - (strip.clientWidth - btn.clientWidth) / 2;
      strip.scrollTo({ left: target, behavior: reduced ? 'instant' : 'smooth' });
    }
  }

  // Keyboard navigation in flipbook mode.
  useEffect(() => {
    if (layout !== 'flip') return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        go(safeIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        go(safeIndex - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Preload adjacent pages so flips feel instant.
  const preloadSrcs = [pages[safeIndex - 1]?.src, pages[safeIndex + 1]?.src].filter(
    Boolean,
  ) as string[];

  return (
    <section
      className={s.viewer}
      aria-label={`${editionLabel} PDF viewer`}
    >
      {/* Sleek studio toolbar */}
      <div className={s.toolbar}>
        <div className={s.meta}>
          <span className={s.badge}>
            {String(safeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>
          <span className={s.pageLabel}>{active.label}</span>
        </div>

        <div className={s.controls}>
          <div className={s.segmented} role="group" aria-label="Reading layout">
            <button
              type="button"
              aria-pressed={layout === 'flip'}
              onClick={() => setLayout('flip')}
            >
              <BookOpen size={15} aria-hidden="true" />
              <span>Page view</span>
            </button>
            <button
              type="button"
              aria-pressed={layout === 'scroll'}
              onClick={() => {
                setLayout('scroll');
                setZoomed(false);
              }}
            >
              <Rows3 size={15} aria-hidden="true" />
              <span>All pages</span>
            </button>
          </div>

          {layout === 'flip' && (
            <button
              type="button"
              className={s.iconBtn}
              aria-pressed={zoomed}
              aria-label={zoomed ? 'Fit page to screen' : 'Zoom in on page'}
              title={zoomed ? 'Fit to screen' : 'Zoom in'}
              onClick={() => setZoomed((z) => !z)}
            >
              {zoomed ? <ZoomOut size={16} /> : <ZoomIn size={16} />}
            </button>
          )}

          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={s.iconBtn}
            aria-label="Open raw PDF in a new tab"
            title="Open PDF in new tab"
          >
            <ExternalLink size={16} />
          </a>

          <a href={pdfUrl} download className={`btn btn-primary btn-sm ${s.dlBtn}`}>
            <Download size={15} aria-hidden="true" />
            <span>Download PDF</span>
          </a>
        </div>
      </div>

      {/* Main reading canvas */}
      {layout === 'flip' ? (
        <>
          <div
            className={s.stage}
            data-zoom={zoomed}
            onTouchStart={({ touches }) => {
              touchRef.current =
                !zoomed && touches.length === 1
                  ? { x: touches[0].clientX, y: touches[0].clientY }
                  : null;
            }}
            onTouchEnd={({ changedTouches }) => {
              if (!touchRef.current) return;
              const dx = changedTouches[0].clientX - touchRef.current.x;
              const dy = changedTouches[0].clientY - touchRef.current.y;
              touchRef.current = null;
              if (Math.abs(dx) > Math.max(44, 1.4 * Math.abs(dy))) {
                go(safeIndex + (dx < 0 ? 1 : -1));
              }
            }}
          >
            <button
              type="button"
              className={`${s.navArrow} ${s.prev}`}
              disabled={safeIndex === 0}
              aria-label="Previous page"
              onClick={() => go(safeIndex - 1)}
            >
              <ArrowLeft size={20} aria-hidden="true" />
            </button>

            <div className={s.sheetWrap} data-zoom={zoomed}>
              <AnimatePresence mode="wait" initial={false} custom={dir}>
                <motion.figure
                  key={active.src}
                  custom={dir}
                  className={s.sheet}
                  initial={
                    reduced
                      ? { opacity: 0 }
                      : { opacity: 0, x: dir > 0 ? 28 : -28, scale: 0.992 }
                  }
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={
                    reduced
                      ? { opacity: 0 }
                      : { opacity: 0, x: dir > 0 ? -24 : 24, scale: 0.992 }
                  }
                  transition={{ duration: reduced ? 0.14 : 0.28, ease: EASE_SETTLE }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- exact exported PDF sheet, lazy-free crisp 1:1 dimensions */}
                  <img
                    src={active.src}
                    alt={`${editionLabel}, page ${safeIndex + 1}: ${active.label}`}
                    width={1220}
                    height={1081}
                    draggable={false}
                    onDoubleClick={() => setZoomed((z) => !z)}
                  />
                </motion.figure>
              </AnimatePresence>
            </div>

            <button
              type="button"
              className={`${s.navArrow} ${s.next}`}
              disabled={safeIndex === count - 1}
              aria-label="Next page"
              onClick={() => go(safeIndex + 1)}
            >
              <ArrowRight size={20} aria-hidden="true" />
            </button>
          </div>

          {/* Mobile prev/next footer controls + hint */}
          <div className={s.mobileBar}>
            <button
              type="button"
              className={s.mobileBtn}
              disabled={safeIndex === 0}
              onClick={() => go(safeIndex - 1)}
            >
              <ArrowLeft size={16} aria-hidden="true" /> Previous
            </button>
            <span className={s.hint}>Swipe or use arrow keys</span>
            <button
              type="button"
              className={s.mobileBtn}
              disabled={safeIndex === count - 1}
              onClick={() => go(safeIndex + 1)}
            >
              Next <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>

          {/* Thumbnail scrubber */}
          <div className={s.thumbsWrap}>
            <div
              className={s.thumbs}
              ref={thumbsRef}
              role="tablist"
              aria-label="Catalog pages"
            >
              {pages.map((p, i) => (
                <button
                  key={p.src}
                  type="button"
                  role="tab"
                  aria-selected={i === safeIndex}
                  aria-label={`Go to page ${i + 1}: ${p.label}`}
                  className={s.thumb}
                  onClick={() => go(i)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- lightweight lazy page thumbnail */}
                  <img
                    src={p.src}
                    alt=""
                    width={1220}
                    height={1081}
                    loading="lazy"
                  />
                  <span>
                    <b>{String(i + 1).padStart(2, '0')}</b> {p.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Hidden adjacent preloads for zero-flicker flips */}
          <div hidden aria-hidden="true">
            {preloadSrcs.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt="" />
            ))}
          </div>
        </>
      ) : (
        <div className={s.scrollDeck}>
          {pages.map((p, i) => (
            <figure key={p.src} className={s.deckItem}>
              <figcaption>
                <b>{String(i + 1).padStart(2, '0')}</b>
                <span>{p.label}</span>
              </figcaption>
              <div className={s.deckSheet}>
                {/* eslint-disable-next-line @next/next/no-img-element -- exact exported PDF sheet */}
                <img
                  src={p.src}
                  alt={`${editionLabel}, page ${i + 1}: ${p.label}`}
                  width={1220}
                  height={1081}
                  loading={i < 2 ? 'eager' : 'lazy'}
                />
              </div>
            </figure>
          ))}
        </div>
      )}

      <div className={s.ctaStrip}>
        <p>Ready to order a counted pack or ask for a custom quote?</p>
        <div>
          <Link href="/packs" className="btn btn-primary btn-sm">
            Shop all packs <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
          <Link href="/build-your-pack" className="link">
            Plan a custom pack <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
