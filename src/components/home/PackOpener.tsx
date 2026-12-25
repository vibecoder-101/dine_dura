'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { HomePack } from '@/lib/homePacks';
import s from './PackOpener.module.css';

/** Opens any pack and shows every piece in it, with its count. */
export function PackOpener({ packs }: { packs: HomePack[] }) {
  const [active, setActive] = useState(0);
  const [size, setSize] = useState(0);
  /** The piece in the light. The first look at a pack walks through them all. */
  const [lit, setLit] = useState<number | null>(null);
  const [tour, setTour] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const shelf = useRef<HTMLDivElement>(null);
  const pack = packs[active];
  const option = pack.sizes[Math.min(size, pack.sizes.length - 1)];
  const spot = lit === null ? undefined : option.pieces[lit]?.place;

  useEffect(() => {
    const el = stage.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      return;
    let timer = 0,
      i = 0;
    const next = () => {
      setLit(i < option.pieces.length ? i : null);
      if (i++ < option.pieces.length) timer = window.setTimeout(next, 950);
    };
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        timer = window.setTimeout(next, 900);
      },
      { threshold: 0.6 },
    );
    seen.observe(el);
    const stop = () => {
      window.clearTimeout(timer);
      seen.disconnect();
    };
    // Pointing at anything in the section hands over control.
    const section = el.closest('section')!;
    section.addEventListener('pointerdown', stop);
    section.addEventListener('dd-point', stop);
    return () => {
      stop();
      section.removeEventListener('pointerdown', stop);
      section.removeEventListener('dd-point', stop);
    };
    // A tour belongs to one pack; changing the guest count does not restart it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tour]);

  function open(i: number) {
    const to = (i + packs.length) % packs.length;
    setActive(to);
    setSize(0);
    setLit(null);
    setTour((n) => n + 1);
    const card = shelf.current?.children[to] as HTMLElement | undefined;
    if (card && shelf.current)
      shelf.current.scrollTo({
        left:
          card.offsetLeft -
          shelf.current.clientWidth / 2 +
          card.clientWidth / 2,
        behavior: 'smooth',
      });
  }
  function point(i: number | null) {
    stage.current?.dispatchEvent(
      new CustomEvent('dd-point', { bubbles: true }),
    );
    setLit(i);
  }

  return (
    <section className={s.opener} aria-labelledby="open-a-pack">
      <header className={s.head}>
        <h2 id="open-a-pack">
          One box, <em>the whole table</em>
        </h2>
        <p>
          Plates, bowls, cups, cutlery, napkins and a waste bag, counted for
          your guests. Pick a pack to look inside.
        </p>
      </header>

      <div className={s.main}>
        <div className={s.stage} ref={stage}>
          <div
            key={pack.key}
            className={s.box}
            data-lit={!!spot}
            style={
              spot &&
              ({
                '--x': spot[0] * 100 + '%',
                '--y': (spot[1] - spot[3] / 2) * 100 + '%',
                '--r': Math.max(spot[2] * 0.62, spot[3] * 0.44) * 100 + 'cqw',
              } as CSSProperties)
            }
          >
            <Image
              src={option.box ?? pack.photo}
              alt={`${pack.name} for ${option.guests} guests, with everything that comes in the box`}
              width={1800}
              height={1180}
              sizes="(max-width: 1000px) 100vw, 62vw"
              className={s.photo}
            />
            {option.box && (
              <Image
                src={option.box}
                alt=""
                width={1800}
                height={1180}
                sizes="(max-width: 1000px) 100vw, 62vw"
                className={s.glow}
              />
            )}
            {option.pieces.map(
              (p, i) =>
                p.place && (
                  <span
                    key={p.name}
                    className={s.tag}
                    data-on={lit === i}
                    data-edge={
                      p.place[0] > 0.8
                        ? 'right'
                        : p.place[0] < 0.2
                          ? 'left'
                          : ''
                    }
                    aria-hidden="true"
                    style={{
                      left: p.place[0] * 100 + '%',
                      top: (p.place[1] - p.place[3]) * 100 + '%',
                      animationDelay: 0.25 + i * 0.05 + 's',
                    }}
                    onPointerEnter={() => point(i)}
                    onPointerLeave={() => point(null)}
                  >
                    <b>{p.count}</b>
                    <span>{p.name}</span>
                  </span>
                ),
            )}
          </div>
        </div>

        <div className={s.card}>
          <div className={s.title} aria-live="polite">
            <h3>{pack.name}</h3>
            <p>
              {pack.style
                ? `${pack.style}, ${pack.made.toLowerCase()}`
                : pack.made}
            </p>
          </div>
          <div className={s.sizes} role="group" aria-label="Guests">
            {pack.sizes.map((o, i) =>
              pack.sizes.length > 1 ? (
                <button
                  key={o.guests}
                  type="button"
                  aria-pressed={o === option}
                  onClick={() => setSize(i)}
                >
                  {o.guests} guests
                </button>
              ) : (
                <span key={o.guests}>{o.guests} guests</span>
              ),
            )}
          </div>
          <ul className={s.list}>
            {option.pieces.map((p, i) => (
              <li
                key={p.name}
                data-on={lit === i}
                onPointerEnter={() => point(i)}
                onPointerLeave={() => point(null)}
              >
                <b>{p.count}</b> {p.name}
              </li>
            ))}
          </ul>
          <div className={s.buy}>
            <p>
              <strong>{option.price}</strong>
              <span>about {option.perGuest} a guest</span>
            </p>
            <Link href={option.href} className="btn btn-light">
              View pack <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </div>

      <div className={s.shelfWrap}>
        <button
          type="button"
          aria-label="Previous pack"
          onClick={() => open(active - 1)}
        >
          <ArrowLeft size={20} />
        </button>
        <div className={s.shelf} ref={shelf}>
          {packs.map((p, i) => (
            <button
              key={p.key}
              type="button"
              aria-pressed={i === active}
              onClick={() => open(i)}
            >
              <Image
                src={p.photo}
                alt=""
                width={300}
                height={240}
                sizes="150px"
              />
              <span>
                {p.name}
                {p.style && <small>{p.style}</small>}
              </span>
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-label="Next pack"
          onClick={() => open(active + 1)}
        >
          <ArrowRight size={20} />
        </button>
      </div>
    </section>
  );
}
