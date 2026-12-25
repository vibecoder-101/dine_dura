'use client';

import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useInView } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Check, LayoutGrid, Pause, Play, X } from 'lucide-react';
import type { HomePack } from '@/lib/homePacks';
import s from './PackOpener.module.css';

const occasions: Record<string, [string, string]> = {
  'meal-mixed': ['A garden', 'engagement'],
  'meal-classic': ['A birthday', 'lunch'],
  'meal-elite': ['Lunch on', 'the veranda'],
  'snacks-classic': ['Time for', 'cake'],
  'snacks-elite': ['Afternoon', 'chai'],
  pooja: ['After the', 'pooja'],
  prasad: ['Sharing', 'prasadam'],
  'travel-3ct': ['Lunch in', 'the hills'],
  'travel-circular': ['A lakeside', 'picnic'],
  family: ['Sunday', 'at home'],
  function: ['A wedding', 'feast'],
};

// Keep the labelled carton in frame when the landscape image crops on tablets.
const boxOnLeft = new Set(['meal-classic', 'meal-elite', 'function', 'snacks-classic', 'prasad', 'travel-circular']);

function scene(pack: HomePack) {
  return occasions[pack.key] ? '/images/catalog/gatherings/' + pack.key + '.jpg' : pack.photo;
}

const slideDelay = 6000;
const motionQuery = '(prefers-reduced-motion: reduce)';

function subscribeMotion(onChange: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

function Lotus() {
  return (
    <svg className={s.lotus} aria-hidden="true" viewBox="0 0 112 54" fill="none"
      stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
      <path d="M56 44C39 30 47 17 56 5c9 12 17 25 0 39Z" />
      <path d="M46 25Q40 15 29 13q0 24 27 31 27-7 27-31-11 2-17 12" />
      <path d="M33 28q-10-6-20-3 14 22 43 19 29 3 43-19-10-3-20 3" />
      <path d="M56 24v20M16 43q20 10 40 1 20 9 40-1" />
      <circle cx="5" cy="33" r="1.5" /><circle cx="107" cy="33" r="1.5" />
    </svg>
  );
}

export function PackOpener({ packs }: { packs: HomePack[] }) {
  const [active, setActive] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  const [backwards, setBackwards] = useState(false);
  const [inside, setInside] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reading, setReading] = useState(false);
  const section = useRef<HTMLElement>(null);
  const chooser = useRef<HTMLDialogElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const inView = useInView(section, { amount: 0.25 });
  const reducedMotion = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(motionQuery).matches,
    () => false,
  );
  const canPlay = !reducedMotion && packs.length > 1;
  const playing = canPlay && !paused && !inside;
  const outgoing = reducedMotion ? null : previous;

  function select(index: number) {
    const next = (index + packs.length) % packs.length;
    if (next === active) return;
    setBackwards(index < active);
    setPrevious(reducedMotion ? null : active);
    setActive(next);
  }

  const advance = useEffectEvent(() => select(active + 1));
  useEffect(() => {
    if (!playing || !inView || reading || outgoing !== null) return;
    const timer = window.setInterval(() => {
      if (!document.hidden && !chooser.current?.open && !start.current) advance();
    }, slideDelay);
    return () => window.clearInterval(timer);
  }, [active, playing, inView, reading, outgoing]);

  return (
    <section ref={section} className={s.opener} id="open-a-pack" aria-label="One box, the whole table"
      aria-roledescription="carousel" data-backwards={backwards}
      onFocus={event => {
        if (event.target.matches(':focus-visible') && !event.target.hasAttribute('data-playback')) setPaused(true);
      }}
      onKeyDown={event => {
        if (chooser.current?.open || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === 'ArrowLeft') select(active - 1);
        if (event.key === 'ArrowRight') select(active + 1);
      }}
    >
      <div className={s.track} aria-live={playing ? 'off' : 'polite'}
        onTouchStart={({ touches }) => {
          start.current = touches.length === 1
            ? { x: touches[0].clientX, y: touches[0].clientY }
            : null;
        }}
        onTouchCancel={() => { start.current = null; }}
        onTouchEnd={({ changedTouches }) => {
          if (!start.current) return;
          const dx = changedTouches[0].clientX - start.current.x;
          const dy = changedTouches[0].clientY - start.current.y;
          start.current = null;
          if (Math.abs(dx) > Math.max(48, 1.5 * Math.abs(dy))) select(active + (dx < 0 ? 1 : -1));
        }}
      >
        {(outgoing === null ? [active] : [outgoing, active]).map(index => (
          <PackSlide key={packs[index].key} pack={packs[index]} current={index === active}
            inside={inside} onFlip={() => setInside(!inside)} onChooseSize={() => setPaused(true)}
            onReading={setReading} onArrive={() => setPrevious(null)} />
        ))}
      </div>

      <div className={s.controls} role="group" aria-label="Browse occasions">
        <button type="button" aria-haspopup="dialog" onClick={() => chooser.current?.showModal()}>
          <LayoutGrid size={16} /> All packs
        </button>
        <span className={s.position}>
          {String(active + 1).padStart(2, '0')}
          <span><i style={{ width: ((active + 1) / packs.length) * 100 + '%' }} /></span>
          {packs.length}
        </span>
        <button type="button" aria-label="Previous pack" onClick={() => select(active - 1)}>
          <ArrowLeft size={20} />
        </button>
        {canPlay && (
          <button type="button" data-playback aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
            onClick={() => {
              if (!playing) setInside(false);
              setPaused(playing);
            }}>
            {playing ? <Pause size={17} /> : <Play size={17} />}
          </button>
        )}
        <button type="button" aria-label="Next pack" onClick={() => select(active + 1)}>
          <ArrowRight size={20} />
        </button>
      </div>

      <dialog ref={chooser} className={s.chooser} aria-labelledby="choose-a-pack"
        onClick={event => {
          if (event.target === event.currentTarget) chooser.current?.close();
        }}>
        <div>
          <header>
            <h3 id="choose-a-pack">Choose a pack</h3>
            <button type="button" aria-label="Close pack chooser" onClick={() => chooser.current?.close()}>
              <X size={20} />
            </button>
          </header>
          <div className={s.options}>
            {packs.map((p, i) => (
              <button key={p.key} type="button" aria-pressed={i === active}
                onClick={() => {
                  select(i);
                  chooser.current?.close();
                }}>
                <Image src={scene(p)} alt="" width={360} height={240} sizes="(max-width: 600px) 44vw, 250px" />
                <span>{p.name}{p.style && <small>{p.style}</small>}</span>
                {i === active && <Check size={17} />}
              </button>
            ))}
          </div>
        </div>
      </dialog>
    </section>
  );
}

function PackSlide({ pack, current, inside, onFlip, onChooseSize, onReading, onArrive }: {
  pack: HomePack;
  current: boolean;
  inside: boolean;
  onFlip: () => void;
  onChooseSize: () => void;
  onReading: (reading: boolean) => void;
  onArrive: () => void;
}) {
  const [ready, setReady] = useState(false);
  const [size, setSize] = useState(0);
  const option = pack.sizes[size];
  const [title, accent] = occasions[pack.key] ?? ['Around', 'the table'];
  const contentsId = 'pack-contents-' + pack.key;
  const src = scene(pack);
  const sizes = '(max-width: 950px) 100vw, 70vw';

  return (
    <div className={s.slide} role="group" aria-roledescription="slide" aria-label={pack.name}
      inert={!current} data-ready={ready}
      onAnimationEnd={event => {
        if (current && event.target === event.currentTarget) onArrive();
      }}
    >
      <div className={s.stage}>
        <Image className={s.ambient} src={src} alt="" fill sizes={sizes} />
        <Image className={s.picture} data-left={boxOnLeft.has(pack.key)} src={src} width={1536} height={1024}
          sizes={sizes} onLoad={() => setReady(true)} onError={() => setReady(true)}
          alt={current ? title + ' ' + accent + ' with the ' + pack.name : ''} />
      </div>

      <div className={s.invitation}
        onPointerEnter={event => { if (event.pointerType === 'mouse') onReading(true); }}
        onPointerLeave={() => onReading(false)}
      >
        <div className={s.paper} data-open={inside}>
          <div className={s.front} inert={inside}>
            <Lotus />
            <p className={s.kicker}>One box, the whole table</p>
            <h2>{title} <em>{accent}</em></h2>
            <div className={s.flourish} aria-hidden="true"><i /></div>
            <p className={s.product}>{pack.name}</p>
            <p className={s.material}>{pack.style && pack.style + ' · '}{pack.made}</p>
          </div>

          <div className={s.back} id={contentsId} inert={!inside}>
            <h3>Inside the box</h3>
            <p className={s.product}>{pack.name}{pack.style && ' · ' + pack.style}</p>
            <ul aria-label="Pack contents">
              {option.pieces.map(piece => (
                <li key={piece.name}><span>{piece.name}</span><i /><span>{piece.count}</span></li>
              ))}
            </ul>
          </div>
        </div>

        <div className={s.sizes} role="group" aria-label="Guests">
          {pack.sizes.length === 1 ? <span>Serves {option.guests} guests</span> :
            pack.sizes.map((o, i) => (
              <button key={o.guests} type="button" aria-pressed={o === option}
                onClick={() => { setSize(i); onChooseSize(); }}>
                {o.guests} guests
              </button>
            ))}
        </div>
        <div className={s.price} aria-atomic="true">
          <span className="sr-only">{pack.name} {pack.style} for {option.guests} guests, </span>
          <strong>{option.price}</strong> <span>About {option.perGuest} per guest</span>
        </div>
        <div className={s.actions}>
          <button type="button" aria-expanded={inside} aria-controls={contentsId}
            onClick={onFlip}>
            {inside ? <><ArrowLeft size={16} /> Occasion</> : <><BookOpen size={17} /> What’s inside</>}
          </button>
          <Link href={option.href}>View pack <ArrowUpRight size={17} /></Link>
        </div>
      </div>
    </div>
  );
}
