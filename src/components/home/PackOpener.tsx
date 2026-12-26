'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { HomePack } from '@/lib/homePacks';
import s from './PackOpener.module.css';

const pictureSizes = '(max-width: 1000px) 100vw, 54vw';

const glide = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 'instant'
    : 'smooth';

/** Pick a poster to see that pack, what is in it and what it costs. */
export function PackOpener({ packs }: { packs: HomePack[] }) {
  const [active, setActive] = useState(0);
  const [guests, setGuests] = useState(0);
  const pack = packs[active];
  const option = pack.sizes.find((o) => o.guests === guests) ?? pack.sizes[0];

  // The last photo stays in place until the next one has loaded.
  const [layers, setLayers] = useState([
    { id: 0, src: pack.scene, ready: true },
  ]);
  const top = layers[layers.length - 1];
  /** Fetched while a pack is only being pointed at, so it opens at once. */
  const [ahead, setAhead] = useState('');
  const [edge, setEdge] = useState({ start: true, end: false });
  const stage = useRef<HTMLElement>(null);
  const shelf = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);

  function open(i: number) {
    const to = (i + packs.length) % packs.length;
    if (to === active) return;
    setActive(to);
    setLayers([
      ...layers.filter((l) => l.ready).slice(-1),
      { id: top.id + 1, src: packs[to].scene, ready: false },
    ]);
    const row = shelf.current;
    const card = row?.children[to] as HTMLElement | undefined;
    if (row && card)
      row.scrollTo({
        left: card.offsetLeft - (row.clientWidth - card.clientWidth) / 2,
        behavior: glide(),
      });
  }

  return (
    <section className={s.opener} aria-labelledby="open-a-pack">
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
        <ul key={pack.key} aria-labelledby="in-the-pack">
          {option.pieces.map(({ name, count }) => (
            <li key={name}>
              <b>{count}</b> <span>{name}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className={s.info}>
        <div aria-live="polite">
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
          <p>
            <strong>{option.price}</strong>
            <span>about {option.perGuest} a guest</span>
          </p>
          <Link href={option.href} className="btn btn-primary btn-lg">
            View pack <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className={s.shelf}>
        <div
          className={s.posters}
          ref={shelf}
          role="group"
          aria-label="Choose a pack"
          onScroll={({ currentTarget: row }) => {
            const start = row.scrollLeft < 8;
            const end = row.scrollLeft + row.clientWidth > row.scrollWidth - 8;
            if (start !== edge.start || end !== edge.end)
              setEdge({ start, end });
          }}
        >
          {packs.map((p, i) => (
            <button
              key={p.key}
              type="button"
              aria-pressed={i === active}
              onPointerEnter={() => setAhead(p.scene)}
              onFocus={() => setAhead(p.scene)}
              onClick={() => {
                open(i);
                // Bring the box back when it has been scrolled past.
                const box = stage.current;
                if (box && box.getBoundingClientRect().top < 70)
                  box.scrollIntoView({ behavior: glide() });
              }}
            >
              <Image
                src={p.poster ?? p.photo}
                alt={p.style ? `${p.name}, ${p.style.toLowerCase()}` : p.name}
                width={1197}
                height={1315}
                sizes="(max-width: 740px) 200px, (max-width: 1500px) 250px, 330px"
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
        </div>
        {[-1, 1].map((way) => (
          <button
            key={way}
            type="button"
            className={s.arrow}
            data-way={way < 0 ? 'back' : 'on'}
            disabled={way < 0 ? edge.start : edge.end}
            aria-label={way < 0 ? 'Earlier packs' : 'More packs'}
            onClick={() =>
              shelf.current?.scrollBy({
                left: way * shelf.current.clientWidth * 0.7,
                behavior: glide(),
              })
            }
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
    setLayers((all) =>
      all.map((l) => (l.id === id && !l.ready ? { ...l, ready: true } : l)),
    );
  }
}
