'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { ProductPhoto } from './TableSetting';
import type { Story } from '@/lib/materialStories';

export function MaterialJourney({ pieces }: { pieces: Story[] }) {
  const track = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [current, select] = useState(0);
  const [ready, setReady] = useState(false);
  const [paused, pause] = useState(false);
  const pausedRef = useRef(false);
  const [reduced, reduce] = useState(false);
  const resume = useRef<() => void>(() => {});
  const navigate = useRef<(i: number) => void>(() => {});
  const piece = pieces[current];

  useEffect(() => {
    const host = track.current!,
      frame = panel.current!,
      el = canvas.current!;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stage:
      ReturnType<typeof import('./StoryStage').createStage> | undefined;
    let raf = 0,
      active = false,
      disposed = false,
      requested = false;
    let index = 0,
      last = 0,
      elapsed = 0,
      started = 0;
    const end = pieces.length - 1;
    const weights = pieces.map(() => 0);
    const startWeights = weights.slice();
    const departures = weights.slice();
    let needsMeasure = false;
    const tick = (now: number) => {
      if (needsMeasure && active) {
        needsMeasure = false;
        measure();
      }
      raf = 0;
      if (!active || !stage || disposed) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!motion.matches && !pausedRef.current) elapsed += dt;
      const progress = motion.matches
        ? 1
        : Math.max(0, Math.min(1, (now - started) / 880));
      for (let i = 0; i < weights.length; i++) {
        // Start the incoming piece before the outgoing one has landed.
        if (i !== index && weights[i] === 0) continue;
        const t =
          i === index || motion.matches
            ? progress
            : Math.min(1, Math.max(0, (now - departures[i]) / 785));
        const eased = t * t * (3 - 2 * t);
        weights[i] =
          startWeights[i] + ((i === index ? 1 : 0) - startWeights[i]) * eased;
      }
      stage.draw(weights, elapsed);
      const inFlight = progress > 0.15 && progress < 0.83;
      if (frame.classList.contains('inFlight') !== inFlight)
        frame.classList.toggle('inFlight', inFlight);
      if (progress < 1 || (!motion.matches && !pausedRef.current))
        raf = requestAnimationFrame(tick);
    };
    const render = () => {
      if (active && !raf && !disposed) raf = requestAnimationFrame(tick);
    };
    resume.current = render;
    function change(next: number) {
      if (next === index) return;
      // A rapid scroll must not restart and stall pieces already returning.
      started = performance.now();
      departures[index] = started;
      startWeights[index] = weights[index];
      startWeights[next] = weights[next];
      index = next;
      select(next);
      render();
    }
    function measure() {
      const travel = host.offsetHeight - frame.offsetHeight;
      if (travel > 0 && end > 0) {
        const top = parseFloat(getComputedStyle(frame).top) || 0;
        const progress =
          ((top - host.getBoundingClientRect().top) / travel) * (end + 0.5) -
          0.25;
        if (Math.abs(progress - index) > 0.52)
          change(Math.max(0, Math.min(end, Math.round(progress))));
      }
      render();
    }
    navigate.current = (next) => {
      const travel = host.offsetHeight - frame.offsetHeight;
      if (travel > 0 && end > 0) {
        const top = parseFloat(getComputedStyle(frame).top) || 0;
        const y =
          window.scrollY +
          host.getBoundingClientRect().top -
          top +
          (travel * (next + 0.25)) / (end + 0.5);
        window.scrollTo({ top: y, behavior: 'instant' });
      }
      change(next);
    };
    const sync = () => {
      reduce(motion.matches);
      measure();
    };
    let arrived = false;
    const visibility = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      if (active && !arrived) {
        arrived = true;
        started = performance.now();
      }
      if (active) {
        measure();
        render();
      }
    });
    const preload = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || requested) return;
        requested = true;
        import('./StoryStage')
          .then(({ createStage }) => {
            if (disposed) return;
            if (!el.getContext('webgl2', { alpha: true, antialias: true }))
              return;
            stage = createStage(
              el,
              pieces.map((p) => p.model),
            );
            started = performance.now();
            setReady(true);
            render();
          })
          .catch(() => {
            if (!disposed) setReady(false);
          });
      },
      { rootMargin: '650px' },
    );
    const resize = new ResizeObserver(measure);
    resize.observe(frame);

    resize.observe(host);
    visibility.observe(frame);
    preload.observe(host);
    const scroll = () => {
      if (active) {
        needsMeasure = true;
        render();
      }
    };
    const lost = () => {
      setReady(false);
      stage?.dispose();
      stage = undefined;
    };
    el.addEventListener('webglcontextlost', lost);
    window.addEventListener('scroll', scroll, { passive: true });
    motion.addEventListener('change', sync);
    sync();
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', scroll);
      el.removeEventListener('webglcontextlost', lost);
      motion.removeEventListener('change', sync);
      resize.disconnect();
      visibility.disconnect();
      preload.disconnect();
      stage?.dispose();
    };
  }, [pieces]);

  return (
    <section
      id="how-its-made"
      aria-label="How our tableware is made"
      className="journey"
      ref={track}
      style={
        {
          '--chapters': pieces.length - 1,
          '--tint': pieces[0].tone,
          '--piece-count': pieces.length,
        } as CSSProperties
      }
    >
      <div className="journeyPanel" ref={panel}>
        <div className="journeyTints" aria-hidden="true">
          {pieces.map((p, i) => (
            <span
              key={p.sku}
              style={{
                backgroundColor: p.tone,
                opacity: i === current ? 1 : 0,
              }}
            />
          ))}
        </div>
        <canvas
          className="shelfCanvas"
          ref={canvas}
          aria-label={
            piece.title + ' ' + piece.piece + ' — illustrative 3D model'
          }
          hidden={!ready}
        />
        <div className="journeyBar">
          <span className="eyeline">How it’s made</span>
          <a href="#custom-pack">
            Skip story <ArrowDown size={15} />
          </a>
        </div>
        <div className="journeyMain">
          <div className="journeyCopy" key={piece.sku} aria-live="polite">
            <span className="chapterNo">
              0{current + 1} / 0{pieces.length}
            </span>
            <h2>
              {piece.title} <br />
              <em>{piece.piece}</em>
            </h2>
            <p>{piece.text}</p>
            <Link className="btn btn-primary storyShop" href={'/products/' + piece.slug}>
              View {piece.tab.toLowerCase()} <ArrowRight size={18} />
            </Link>
          </div>
          <div className="storyObject">
            <div className="objectSurface">
              {!ready && (
                <ProductPhoto
                  src={piece.photo}
                  name={piece.title + ' ' + piece.piece}
                />
              )}
            </div>
            <div className="storyCaption">
              <span>
                {piece.size} · {piece.price} per {piece.unit}
              </span>
              {ready && !reduced && (
                <button
                  type="button"
                  aria-label={paused ? 'Resume rotation' : 'Pause rotation'}
                  onClick={() => {
                    pausedRef.current = !paused;
                    pause(!paused);
                    if (paused) resume.current();
                  }}
                >
                  {paused ? <Play size={14} /> : <Pause size={14} />}
                </button>
              )}
            </div>
          </div>
          <div className="journeyProcess" key={'steps' + piece.sku}>
            <h3>{piece.material}</h3>
            <ol>
              {piece.steps.map(([step, description], i) => (
                <li key={step}>
                  <span>0{i + 1}</span>
                  <div>
                    <strong>{step}</strong>
                    <p>{description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className="journeyNav" aria-label="Choose a piece" role="group">
          <button
            aria-label="Previous piece"
            disabled={!current}
            onClick={() => navigate.current(current - 1)}
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            {pieces.map((item, i) => (
              <button
                key={item.sku}
                aria-pressed={i === current}
                aria-label={item.tab}
                onClick={() => navigate.current(i)}
              >
                <span className="shelfSlot" aria-hidden="true">
                  <canvas className="restingPiece" aria-hidden="true" />
                  {!ready && <ProductPhoto src={item.photo} name={item.tab} />}
                </span>
                <span>{item.tab}</span>
              </button>
            ))}
          </div>
          <button
            aria-label="Next piece"
            disabled={current === pieces.length - 1}
            onClick={() => navigate.current(current + 1)}
          >
            <ArrowRight size={20} />
          </button>
        </div>
        <Link href={'/products/' + piece.slug} className="btn btn-primary mobileStoryLink">
          View {piece.tab.toLowerCase()} <ArrowRight size={17} />
        </Link>
      </div>
    </section>
  );
}
