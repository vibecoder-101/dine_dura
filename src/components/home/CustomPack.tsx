'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Minus, Plus } from 'lucide-react';
import s from './CustomPack.module.css';

/** The same limits as the form on /build-your-pack. */
const LEAST = 4,
  MOST = 250;

/** One plate appears for every guest; the number carries over to the form. */
export function CustomPack() {
  const [guests, setGuests] = useState(75);
  const set = (n: number) => setGuests(Math.max(LEAST, Math.min(MOST, n)));
  // Size the plates so any number of them fills the same table.
  const across = Math.max(3, Math.ceil(Math.sqrt(guests * 1.45)));
  return (
    <section
      id="custom-pack"
      className={s.custom}
      aria-labelledby="custom-title"
    >
      <div className={s.copy}>
        <h2 id="custom-title">
          A table for <output htmlFor="custom-guests">{guests}</output>
        </h2>
        <p>
          Choose the plates, bowls, cups and cutlery yourself. Send us your list
          and we’ll come back with a price.
        </p>
        <div className={s.dial}>
          <button
            type="button"
            aria-label="One guest fewer"
            onClick={() => set(guests - 1)}
          >
            <Minus size={18} />
          </button>
          <input
            id="custom-guests"
            type="range"
            aria-label="Number of guests"
            min={LEAST}
            max={MOST}
            value={guests}
            onChange={(e) => set(Number(e.target.value))}
            style={
              {
                '--at': ((guests - LEAST) / (MOST - LEAST)) * 100 + '%',
              } as React.CSSProperties
            }
          />
          <button
            type="button"
            aria-label="One guest more"
            onClick={() => set(guests + 1)}
          >
            <Plus size={18} />
          </button>
        </div>
        <Link
          href={'/build-your-pack?guests=' + guests}
          className="btn btn-primary"
        >
          Build a pack for {guests} guests <ArrowRight size={18} />
        </Link>
      </div>
      <div
        className={s.table}
        aria-hidden="true"
        style={{ gridTemplateColumns: `repeat(${across}, 1fr)` }}
      >
        {Array.from({ length: guests }, (_, i) => (
          <span key={i} data-palm={(i * i * 31 + i * 17) % 101 < 36} />
        ))}
      </div>
    </section>
  );
}
