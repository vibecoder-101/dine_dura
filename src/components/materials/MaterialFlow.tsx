'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import { ArrowDown, Pause, Play } from 'lucide-react';
import type { MaterialChapter } from '@/lib/materialFlow';
import s from './MaterialFlow.module.css';

/** The opening title takes this share of a chapter; see stage.ts. */
const OPENING = 0.6;
const clamp = (x: number) => Math.max(0, Math.min(1, x));

export function MaterialFlow({ chapters }: { chapters: MaterialChapter[] }) {
  const track = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const focus = useRef<HTMLDivElement>(null);
  /** -1 is the opening title. */
  const [chapter, setChapter] = useState(-1);
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    const host = track.current!,
      frame = panel.current!,
      el = canvas.current!;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stage: ReturnType<typeof import('./stage').createStage> | undefined;
    let raf = 0,
      seen = false,
      gone = false,
      asked = false,
      target = 0,
      at = -1,
      last = 0,
      clock = 0;
    const pointer = { x: 0, y: 0 };

    const read = () => {
      const travel = host.offsetHeight - frame.offsetHeight;
      if (travel <= 0) return;
      const top = parseFloat(getComputedStyle(frame).top) || 0;
      const share = clamp((top - host.getBoundingClientRect().top) / travel);
      target = share * (OPENING + chapters.length);
      const now =
        target < OPENING
          ? -1
          : Math.min(chapters.length - 1, Math.floor(target - OPENING));
      const local = target - OPENING - now;
      const q = now < 0 ? 0 : clamp((local - 0.05) / 0.77);
      const part = Math.min(2, Math.floor(q * 3));
      setChapter(now);
      setStep(part);
      frame.style.setProperty('--step', String(clamp(q * 3 - part)));
      frame.style.setProperty('--local', String(now < 0 ? 0 : clamp(local)));
    };
    const tick = (now: number) => {
      raf = 0;
      if (!stage || !seen || gone || still.matches) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      if (!pausedRef.current) clock += dt;
      if (at < 0) at = target;
      // Jumping from the menu skips the chapters in between.
      if (Math.abs(target - at) > 1.1)
        at = target - Math.sign(target - at) * 0.3;
      at += (target - at) * (1 - Math.exp(-dt * 7));
      if (Math.abs(target - at) < 0.0004) at = target;
      stage.draw(at, clock, pausedRef.current ? { x: 0, y: 0 } : pointer);
      if (!pausedRef.current || at !== target)
        raf = requestAnimationFrame(tick);
    };
    const run = () => {
      if (!raf && !gone) raf = requestAnimationFrame(tick);
    };
    wake.current = run;
    const load = () => {
      if (asked || still.matches) return;
      asked = true;
      import('./stage')
        .then(({ createStage }) => {
          if (gone) return;
          stage = createStage(
            el,
            focus.current!,
            chapters.map((c) => c.key),
          );
          setReady(true);
          run();
        })
        // Without WebGL the photographs stay in place.
        .catch(() => setReady(false));
    };
    const onScroll = () => {
      if (!seen) return;
      read();
      run();
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onLost = (e: Event) => {
      e.preventDefault();
      setReady(false);
      stage?.dispose();
      stage = undefined;
    };
    const onMotion = () => {
      if (still.matches) setReady(false);
      else if (stage) setReady(true);
      load();
      run();
    };
    const view = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen) {
        load();
        read();
        run();
      }
    });
    const size = new ResizeObserver(() => {
      read();
      run();
    });
    view.observe(frame);
    size.observe(frame);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    el.addEventListener('webglcontextlost', onLost);
    still.addEventListener('change', onMotion);
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      view.disconnect();
      size.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointer);
      el.removeEventListener('webglcontextlost', onLost);
      still.removeEventListener('change', onMotion);
      stage?.dispose();
    };
  }, [chapters]);

  function jump(i: number) {
    const host = track.current!,
      frame = panel.current!;
    const travel = host.offsetHeight - frame.offsetHeight;
    const top = parseFloat(getComputedStyle(frame).top) || 0;
    const start = window.scrollY + host.getBoundingClientRect().top - top;
    window.scrollTo({
      top:
        start + (travel * (OPENING + i + 0.09)) / (OPENING + chapters.length),
      behavior: 'instant',
    });
  }

  return (
    <section
      ref={track}
      className={s.flow}
      aria-label="How each material becomes tableware"
      style={{ '--length': OPENING + chapters.length } as CSSProperties}
    >
      <div
        ref={panel}
        className={s.panel}
        data-ready={ready}
        data-opening={chapter < 0}
      >
        <div className={s.tints} aria-hidden="true">
          {chapters.map((c, i) => (
            <span
              key={c.key}
              style={{ background: c.tone, opacity: i === chapter ? 1 : 0 }}
            />
          ))}
        </div>

        <div className={s.words} aria-hidden="true">
          {chapters.map((c, i) => (
            <span
              key={c.key}
              data-on={i === chapter}
              data-past={i < chapter}
              style={{ '--letters': c.word.length } as CSSProperties}
            >
              {c.word}
            </span>
          ))}
        </div>

        <div ref={focus} className={s.focus}>
          {!ready &&
            chapters.map((c, i) => (
              <Image
                key={c.key}
                src={`/images/materials/${c.key}.webp`}
                alt=""
                width={1200}
                height={960}
                data-on={i === chapter}
                priority={i === 0}
              />
            ))}
        </div>
        <canvas ref={canvas} className={s.canvas} aria-hidden="true" />

        <header className={s.opening} inert={chapter >= 0}>
          <span className="eyebrow">Our materials</span>
          <h1>
            From plant <br />
            to <em>plate</em>
          </h1>
          <p>
            Cane, palm leaf, paper and wood. Scroll to watch each one become the
            tableware in your pack.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => jump(0)}
          >
            See how it’s made <ArrowDown size={18} />
          </button>
        </header>

        {chapters.map((c, i) => (
          <article
            key={c.key}
            className={s.chapter}
            data-on={i === chapter}
            inert={i !== chapter}
          >
            <div className={s.lead}>
              <span className={s.count}>
                {i + 1} <i>of {chapters.length}</i>
              </span>
              <h2>{c.word}</h2>
              <p>{c.text}</p>
              <a className="link" href={'#' + c.slug}>
                How to use it <ArrowDown size={15} />
              </a>
            </div>
            <ol className={s.steps}>
              {c.steps.map((part, n) => (
                <li
                  key={part.title}
                  data-state={
                    i !== chapter
                      ? 'next'
                      : n < step
                        ? 'done'
                        : n === step
                          ? 'now'
                          : 'next'
                  }
                >
                  <strong>{part.title}</strong>
                  <span>{part.text}</span>
                </li>
              ))}
            </ol>
          </article>
        ))}

        {ready && (
          <button
            type="button"
            className={s.pause}
            aria-label={paused ? 'Play movement' : 'Pause movement'}
            onClick={() => {
              pausedRef.current = !paused;
              setPaused(!paused);
              wake.current();
            }}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
        )}

        <nav className={s.rail} aria-label="Materials">
          {chapters.map((c, i) => (
            <button
              key={c.key}
              type="button"
              aria-current={i === chapter ? 'step' : undefined}
              data-past={i < chapter}
              onClick={() => jump(i)}
            >
              {c.tab}
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
