'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ArrowRight, ChevronRight } from 'lucide-react';
import { packView } from '@/lib/studio';
import s from './OccasionPicker.module.css';

const scenes: Record<string, { title: string; alt: string }> = {
  travel: {
    title: 'Lunch on the road',
    alt: 'A sugarcane tray with chapatis, potatoes and salad overlooking the hills',
  },
  prasad: {
    title: 'Sweets to share',
    alt: 'Laddoos served in a palm leaf bowl on a sugarcane plate',
  },
  pooja: { title: 'After the aarti', alt: 'Kheer and fruit beside a lit diya' },
  snacks: { title: 'Time for chai', alt: 'Samosas and a kraft cup of chai' },
  meal: {
    title: 'Lunch in the garden',
    alt: 'Pulao and raita served on palm leaf tableware',
  },
};
type Choice = {
  slug: string;
  shortTitle: string;
  image: string;
  pack?: { slug: string; guests: string; price: string };
};
export function OccasionPicker({ choices }: { choices: Choice[] }) {
  const [selected, select] = useState('');
  const current = choices.find((c) => c.slug === selected) ?? choices[0];
  if (!current) return null;
  const { slug, shortTitle, pack } = current;
  return (
    <section
      className={s.picker}
      id="occasions"
      aria-labelledby="occasion-heading"
    >
      <header>
        <h2 id="occasion-heading">Shop by occasion</h2>
        <Link href="/packs">
          All packages <ArrowUpRight size={17} />
        </Link>
      </header>
      <div className={s.menu} role="group" aria-label="Preview an occasion">
        {choices.map((c) => {
          const view = packView(c.slug);
          const [label, ...suffix] = c.shortTitle.split(' ');
          return (
            <button
              type="button"
              key={c.slug}
              aria-pressed={slug === c.slug}
              aria-controls="occasion-preview"
              onClick={() => select(c.slug)}
            >
              <Image
                unoptimized
                src={view ? '/images/atelier/' + view + '.webp' : c.image}
                width={72}
                height={72}
                alt=""
              />
              <span>
                {label}
                <span className={s.suffix}>{' ' + suffix.join(' ')}</span>
                {c.pack && (
                  <small>
                    {c.pack.guests
                      .replace('Persons', 'guests')
                      .replace(' / ', ' or ')}
                  </small>
                )}
              </span>
              <span className={s.price}>{c.pack?.price}</span>
              <ChevronRight size={18} strokeWidth={1.6} />
            </button>
          );
        })}
      </div>
      <Link
        id="occasion-preview"
        className={s.frame}
        href={pack ? '/pack/' + pack.slug : '/packs?occasion=' + slug}
      >
        {choices.map((c) => (
          <Image
            key={c.slug}
            src={
              scenes[c.slug]
                ? '/images/atelier/scene-' + c.slug + '.webp'
                : c.image
            }
            unoptimized
            fill
            alt={scenes[c.slug]?.alt || ''}
            aria-hidden={c.slug !== slug}
          />
        ))}
        <div className={s.caption} aria-live="polite">
          <div key={slug}>
            <strong>{scenes[slug]?.title || shortTitle}</strong>
            {pack && (
              <small>
                {pack.guests.replace('Persons', 'guests')} · {pack.price}
              </small>
            )}
          </div>
          <span>
            View {shortTitle.replace(' Party', ' Pack')}{' '}
            <ArrowRight size={17} />
          </span>
        </div>
      </Link>
    </section>
  );
}
