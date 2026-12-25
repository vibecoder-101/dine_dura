'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { HomePack } from '@/lib/homePacks';
import s from './GuestPicker.module.css';

/** Starts from the guest count and lists the packs made for it. */
export function GuestPicker({ packs }: { packs: HomePack[] }) {
  const counts = [
    ...new Set(packs.flatMap((p) => p.sizes.map((o) => o.guests))),
  ].sort((a, b) => a - b);
  const [guests, setGuests] = useState(counts.includes(15) ? 15 : counts[0]);
  const [shown, setShown] = useState('');
  const matches = packs.flatMap((p) => {
    const option = p.sizes.find((o) => o.guests === guests);
    return option ? [{ ...p, option }] : [];
  });
  const picture = matches.find((p) => p.key === shown) ?? matches[0];

  return (
    <section className={s.guests} aria-labelledby="how-many">
      <div className={s.left}>
        <h2 id="how-many">How many are coming?</h2>
        <div className={s.picture} aria-hidden="true">
          {matches.map((p) => (
            <Image
              key={p.key}
              src={p.photo}
              alt=""
              width={1200}
              height={960}
              sizes="(max-width: 900px) 1px, 42vw"
              data-on={p === picture}
            />
          ))}
        </div>
      </div>
      <div className={s.right}>
        <div className={s.numbers} role="group" aria-label="Number of guests">
          {counts.map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={n === guests}
              aria-label={`${n} guests`}
              onClick={() => {
                setGuests(n);
                setShown('');
              }}
            >
              {n}
            </button>
          ))}
        </div>
        <ul className={s.list} aria-live="polite" key={guests}>
          {matches.map((p, i) => (
            <li key={p.key} style={{ animationDelay: i * 0.05 + 's' }}>
              <Link
                href={p.option.href}
                data-on={p === picture}
                onPointerEnter={() => setShown(p.key)}
                onFocus={() => setShown(p.key)}
              >
                <Image
                  src={p.photo}
                  alt=""
                  width={240}
                  height={192}
                  sizes="96px"
                />
                <span className={s.name}>
                  <strong>{p.name}</strong>
                  <small>
                    {p.style ? `${p.style}, ${p.made.toLowerCase()}` : p.made}
                  </small>
                </span>
                <span className={s.price}>
                  <strong>{p.option.price}</strong>
                  <small>about {p.option.perGuest} a guest</small>
                </span>
                <ArrowUpRight size={22} aria-hidden="true" />
              </Link>
            </li>
          ))}
          <li
            className={s.other}
            style={{ animationDelay: matches.length * 0.05 + 's' }}
          >
            <a href="#custom-pack">Another number of guests?</a>
          </li>
        </ul>
      </div>
    </section>
  );
}
