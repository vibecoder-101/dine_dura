import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { HomePack } from '@/lib/homePacks';
import { Reveal, StaggerGroup, StaggerItem } from '@/components/MotionPrimitives';
import s from './PackFinishes.module.css';

const finishes = [
  {
    edition: 'Classic',
    made: 'All sugarcane',
    text: 'White, smooth and light in the hand.',
    picture: '/images/home/classic.webp',
    tone: '#c3d7b6',
  },
  {
    edition: 'Elite',
    made: 'All areca palm leaf',
    text: 'Natural grain, so no two plates match.',
    picture: '/images/home/elite.webp',
    tone: '#efdcb9',
  },
  {
    edition: 'Eco Fusion',
    made: 'Areca and sugarcane',
    text: 'A palm leaf dinner plate with white alongside.',
    picture: '/images/home/eco-fusion.webp',
    tone: '#dcc4a8',
  },
];

/** What the word in the pack name means, and the packs that carry it. */
export function PackFinishes({ packs }: { packs: HomePack[] }) {
  const shown = finishes
    .map((f) => ({
      ...f,
      packs: packs.filter((p) => p.name.includes(f.edition.toUpperCase())),
    }))
    .filter((f) => f.packs.length);
  if (!shown.length) return null;
  return (
    <section className={s.finishes} aria-labelledby="finishes">
      <Reveal y={18}>
        <header className={s.head}>
          <h2 id="finishes">
            Classic, Elite or <em>Eco Fusion</em>
          </h2>
          <p>
            The word in the name tells you what the plates are made of.{' '}
            <Link href="/materials">See how they’re made</Link>
          </p>
        </header>
      </Reveal>
      <StaggerGroup className={s.panels} stagger={0.08}>
        {shown.map((f) => (
          <StaggerItem key={f.edition} className="grid">
            <article style={{ background: f.tone }}>
              <h3>{f.edition}</h3>
              <p>
                <strong>{f.made}.</strong> {f.text}
              </p>
              <ul>
                {f.packs.map((p) => (
                  <li key={p.key}>
                    <Link href={p.sizes[0].href}>
                      <span>
                        {p.name}
                        <small>
                          {p.sizes.length > 1 ? 'From ' : ''}
                          {p.sizes[0].price}
                        </small>
                      </span>
                      <ArrowRight size={18} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
              <div className={s.plate}>
                <Image
                  src={f.picture}
                  alt={`${f.edition} dinner plate with a smaller plate on top`}
                  width={1300}
                  height={1300}
                  sizes="(max-width: 900px) 92vw, 36vw"
                />
              </div>
            </article>
          </StaggerItem>
        ))}
      </StaggerGroup>
    </section>
  );
}
