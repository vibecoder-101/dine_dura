import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowRight, Download } from 'lucide-react';
import { DineDuraLogo } from '@/components/Logo';
import { PlayOnView } from '@/components/PlayOnView';
import { catalogue } from '@/lib/catalogue';
import { PARTNER_STANDARDS } from '@/lib/partnerStandards';
import {
  catalogPacks,
  guestLabel,
  type PlaceSetting,
  type SettingPiece,
} from '@/lib/placeSettings';
import { readDb } from '@/lib/store';
import { packOccasions } from '@/lib/studio';
import PackBrowser, { PackContents } from './PackBrowser';
import './catalog.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Catalog | Dine Dura',
  description:
    'How Dine Dura tableware gets from sugarcane and areca palm to your table, with every plate, piece and pack in the range.',
};

const editions = [
  {
    title: 'Dine Dura Catalogue',
    description: 'Explore sugarcane and palm leaf tableware, compare sizes and see all 12 pack styles.',
    cover: '/downloads/main.jpg',
    pdf: '/downloads/Dine-Dura-Catalog.pdf',
  },
  {
    title: 'Bleached Catalogue',
    description: 'Browse white sugarcane tableware and companion pieces, with item counts for every pack size.',
    cover: '/downloads/bleached.jpg',
    pdf: '/downloads/Dine-Dura-Bleached-Catalogue.pdf',
  },
];
const ART = '/images/journey/';

/** Drawings share one ground line, so each is placed by its own size. */
const art = {
  cane: [260, 216],
  pulp: [260, 216],
  mould: [260, 216],
  palm: [260, 216],
  dry: [260, 216],
  heatpress: [260, 216],
  box: [420, 356],
  van: [260, 156],
  table: [260, 198],
  bag: [260, 216],
} as const;

type Step = { art: keyof typeof art; title: string; text: string };
const cane: Step[] = [
  {
    art: 'cane',
    title: 'Press the cane',
    text: 'Pressing out the juice leaves a fibre called bagasse.',
  },
  {
    art: 'pulp',
    title: 'Make the pulp',
    text: 'The fibre is separated and mixed into a soft pulp.',
  },
  {
    art: 'mould',
    title: 'Mould the plate',
    text: 'Heat and pressure set the pulp into plates, trays and bowls.',
  },
];
const palm: Step[] = [
  {
    art: 'palm',
    title: 'Gather the sheath',
    text: 'The broad base of the leaf falls from the palm by itself.',
  },
  {
    art: 'dry',
    title: 'Wash and dry',
    text: 'Each sheath is cleaned, then dried before pressing.',
  },
  {
    art: 'heatpress',
    title: 'Press the shape',
    text: 'A heated mould shapes the sheath. The grain of the leaf stays.',
  },
];
const table: Step[] = [
  {
    art: 'van',
    title: 'Send it out',
    text: 'One box comes to your address.',
  },
  {
    art: 'table',
    title: 'Set the table',
    text: 'Every guest’s pieces are already counted.',
  },
  {
    art: 'bag',
    title: 'Clear up',
    text: 'Used pieces go in the waste bag from the box.',
  },
];

function Steps({ steps, from = 1 }: { steps: Step[]; from?: number }) {
  return (
    <ol start={from}>
      {steps.map((step, i) => {
        const [w, h] = art[step.art];
        return (
          <li key={step.art} className={'catStep catStep-' + step.art}>
            <Image
              unoptimized
              src={ART + step.art + '.svg'}
              width={w}
              height={h}
              alt=""
            />
            <h4>
              <span>{from + i}</span> {step.title}
            </h4>
            <p>{step.text}</p>
          </li>
        );
      })}
    </ol>
  );
}

/** Pieces without a product photo yet use a drawing in the catalog's style. */
const drawn: Record<string, string> = {
  'DD-NAP-PKT15': ART + 'piece-tissues.svg',
  'DD-LIN-MED': ART + 'piece-bag.svg',
  'DD-LIN-LRG': ART + 'piece-bag.svg',
};

const shelf = ['plate', 'tray', 'bowl', 'cup', 'cutlery', 'napkin', 'dustbin-liner'];

const iconSize = {
  tray: [134, 112],
  plate: [124, 124],
  bowl: [124, 84],
  cup: [84, 104],
} as const;

function PieceIcon({ piece }: { piece: SettingPiece }) {
  const material = piece.areca ? 'areca' : 'sugarcane';
  const file = piece.kind === 'cup' ? 'cup' : piece.kind + '-' + material;
  const [w, h] = iconSize[piece.kind];
  // Plates and trays are to scale. A 180 ml bowl is about 5 inches across.
  const inches =
    piece.inches ?? (piece.kind === 'cup' ? (piece.size.startsWith('2') ? 3.4 : 3) : 5);
  return (
    <span
      className={'catPiece catPiece-' + piece.kind}
      data-areca={piece.areca}
      data-size={piece.size}
    >
      <Image
        unoptimized
        src={ART + 'icon-' + (piece.kind === 'tray' ? 'tray' : file) + '.svg'}
        width={w}
        height={h}
        alt=""
        style={{ '--inches': inches } as CSSProperties}
      />
      <span>
        {piece.size}
        <small>
          {piece.kind === 'cup' ? 'paper cup' : piece.areca ? 'areca ' + piece.kind : 'sugarcane ' + piece.kind}
        </small>
      </span>
    </span>
  );
}

function Setting({ style, label }: { style: PlaceSetting; label: string }) {
  const of = (...kinds: SettingPiece['kind'][]) =>
    style.pieces.filter((piece) => kinds.includes(piece.kind));
  return (
    <li className="catSetting" aria-label={style.title}>
      {label && <b>{label}</b>}
      <div className="catPlates">
        {of('tray', 'plate').map((piece) => (
          <PieceIcon key={piece.sku} piece={piece} />
        ))}
      </div>
      <div className="catSmall">
        {of('bowl', 'cup').map((piece) => (
          <PieceIcon key={piece.sku} piece={piece} />
        ))}
        {style.spoon && (
          <span className="catPiece catPiece-cutlery">
            <Image
              unoptimized
              src={ART + (style.fork ? 'icon-cutlery.svg' : 'icon-spoon.svg')}
              width={style.fork ? 96 : 52}
              height={124}
              alt=""
              style={{ '--inches': style.fork ? 4.3 : 2.3 } as CSSProperties}
            />
            <span>
              {style.fork ? 'Spoon, fork' : 'Spoon'}
              <small>wooden</small>
            </span>
          </span>
        )}
      </div>
    </li>
  );
}

const plateNames = [
  ['Sugarcane', 'cane', [['11 inch', 'Dinner plate'], ['10 inch', 'Plate'], ['7 inch', 'Snack plate']]],
  ['Areca palm leaf', 'palm', [['12 inch', 'Dinner plate'], ['10 inch', 'Plate'], ['8 inch', 'Snack plate']]],
] as const;

export default async function CatalogPage() {
  const [db, products] = await Promise.all([readDb(), catalogue()]);
  const packs = catalogPacks(db);
  const posters = packs.flatMap((pack) => pack.styles.map((style) => ({
    ...style,
    note: pack.occasion === 'travel' ? style.name + ', ' : '',
    href: '/pack/' + pack.slug + '?variant=' + encodeURIComponent(style.sku),
  })));
  const place = (category: string) => {
    const index = shelf.indexOf(category);
    return index < 0 ? shelf.length : index;
  };
  const pieces = [...products].sort((a, b) => place(a.category) - place(b.category));
  return (
    <div className="catPage">
      <section className="catLibrary" aria-labelledby="catalogues">
        <h1 id="catalogues">Our catalogues</h1>
        <div className="catBooks">
          {editions.map((book) => (
            <article key={book.pdf}>
              <a href={book.pdf} className="catBookCover" target="_blank" rel="noopener noreferrer" aria-label={'Open ' + book.title}>
                <Image src={book.cover} width={420} height={420} unoptimized alt="" />
              </a>
              <div>
                <h2>{book.title}</h2>
                <p>{book.description}</p>
                <div className="catBookLinks">
                  <a className="btn btn-primary" href={book.pdf} target="_blank" rel="noopener noreferrer">View PDF <ArrowRight size={16} /></a>
                  <a className="link" href={book.pdf} download>Download <Download size={16} /></a>
                </div>
              </div>
            </article>
          ))}
        </div>
        <nav className="catJump" aria-label="In this catalog">
          <a className="btn btn-outline" href="#cat-range">Individual products <ArrowDown size={16} /></a>
          <a className="btn btn-outline" href="#cat-packs">Packs <ArrowDown size={16} /></a>
        </nav>
      </section>
      <section className="catSheet catCover">
        <div className="catCoverCopy">
          <div className="catPrintOnly">
            <DineDuraLogo variant="dark" />
          </div>
          <h2>From cane and palm to your table</h2>
          <p>
            The Dine Dura catalog. Plates, bowls and complete packs in sugarcane
            fibre and areca palm leaf, counted and boxed for your guests.
          </p>
          <div className="catActions">
            <a className="link" href="#journey">
              See the journey <ArrowDown size={16} />
            </a>
          </div>
        </div>
        <div className="catCrown">
          <Image unoptimized loading="eager" src={ART + 'crown.svg'} width={1060} height={1060} alt="" />
          <Image
            loading="eager"
            src={ART + 'plate-half.webp'}
            width={1000}
            height={1000}
            sizes="(min-width: 900px) 30vw, 55vw"
            alt="One round plate, the left half white sugarcane fibre and the right half areca palm leaf, with sugarcane growing from the left and palm fronds from the right"
          />
        </div>
      </section>

      <section className="catSheet catJourney" id="journey" aria-labelledby="cat-journey">
        <header className="catHead">
          <h2 id="cat-journey">Two plants, one box</h2>
          <p>
            Follow the green cord for sugarcane and the brown cord for areca palm
            leaf. They meet where Dine Dura packs your order.
          </p>
        </header>
        <PlayOnView className="catMapFrame">
          <div className="catMap">
            <Image unoptimized className="catCords" src={ART + 'cords-wide.svg'} width={1440} height={720} alt="" />
            <div className="catLane catLaneCane">
              <h3>Sugarcane</h3>
              <Steps steps={cane} />
            </div>
            <div className="catLane catLanePalm">
              <h3>Areca palm leaf</h3>
              <Steps steps={palm} />
            </div>
            <Image unoptimized className="catJoinCords" src={ART + 'cords-join.svg'} width={360} height={96} alt="" />
            <div className="catHub">
              <Image unoptimized src={ART + 'box.svg'} width={420} height={356} alt="" />
              <h3>
                <span>4</span> Count and pack
              </h3>
              <p>
                This is our part. We count the pieces for your guests, add
                cutlery, napkins and a waste bag, and tick off every item before
                the box is closed.
              </p>
            </div>
            <Image unoptimized className="catOutCord" src={ART + 'cord-out.svg'} width={360} height={64} alt="" />
            <div className="catAfter">
              <h3>At your table</h3>
              <Steps steps={table} from={5} />
            </div>
          </div>
        </PlayOnView>
      </section>

      <section className="catSheet catScale" aria-labelledby="cat-scale">
        <div className="catScaleCopy">
          <h2 id="cat-scale">Round plates, shown to scale</h2>
          <p>
            Six sizes in two materials. Each plate here is drawn at its true size
            next to the others.
          </p>
          <dl>
            {plateNames.map(([material, tone, sizes]) => (
              <div key={material} className={'catSizes catSizes-' + tone}>
                <dt>{material}</dt>
                {sizes.map(([size, name]) => (
                  <dd key={size}>
                    <b>{size}</b> {name}
                  </dd>
                ))}
                <dd className="catSizesNote">
                  {tone === 'cane'
                    ? 'White, light and rigid, with a raised rim.'
                    : 'Every plate has its own grain, straight from the leaf.'}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="catNested">
          <Image
            src={ART + 'plates-nested.webp'}
            width={1280}
            height={1280}
            sizes="(min-width: 900px) 50vw, 94vw"
            alt="Half plates nested by size: sugarcane in 7, 10 and 11 inch on the left, areca palm leaf in 8, 10 and 12 inch on the right"
          />
          {[
            ['l', 11],
            ['l', 10],
            ['l', 7],
            ['r', 12],
            ['r', 10],
            ['r', 8],
          ].map(([side, inch]) => (
            <span
              key={side + '' + inch}
              className={'catInch catInch-' + side}
              style={{ '--inch': inch } as CSSProperties}
              aria-hidden="true"
            >
              {inch}
              <small> inch</small>
            </span>
          ))}
        </div>
      </section>

      <section className="catSheet catRange" aria-labelledby="cat-range">
        <header className="catHead">
          <h2 id="cat-range">Individual products</h2>
          <p>Every plate, tray, bowl, cup and extra on its own, sold by the piece.</p>
        </header>
        <ul>
          {pieces.map((piece) => {
            const [name, detail] = piece.name.split(', ');
            return (
              <li key={piece.id}>
                <Link href={'/products/' + piece.slug}>
                  <Image
                    src={drawn[piece.sku] ?? piece.photo}
                    unoptimized={piece.sku in drawn}
                    width={1200}
                    height={900}
                    sizes="(min-width: 900px) 18vw, 46vw"
                    alt=""
                  />
                  <h3>{name}</h3>
                  <p>{detail ? detail[0].toUpperCase() + detail.slice(1) : piece.size}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <PackBrowser packs={packs.filter((pack) => pack.styles.length > 0)} />
      {Array.from({ length: Math.ceil(posters.length / 4) }, (_, index) => (
        <section key={index} className="catSheet catPacks catPrintOnly">
          <header className="catHead">
            <h2>Packs</h2>
            <p>Every pack by its exact name, with everything that is in the box.</p>
          </header>
          <div className="catPackGrid">
            {posters.slice(index * 4, index * 4 + 4).map((style) => (
              <Link key={style.key} href={style.href} className="catPack">
                <Image src={style.poster} width={1200} height={960} alt="" unoptimized />
                <div>
                  <h3>{style.title}</h3>
                  <p>{style.note}{guestLabel(style.guests)}</p>
                  <PackContents style={style} />
                </div>
              </Link>
            ))}
          </div>
        </section>
      ))}
      <section className="catSheet catGuests" aria-labelledby="cat-guests">
        <header className="catHead">
          <h2 id="cat-guests">What each guest gets</h2>
          <p>
            Plates and trays are drawn to scale. Green is sugarcane and brown is
            areca palm leaf. Every box also has napkins or tissues, and at least
            one waste bag.
          </p>
        </header>
        <div className="catChart">
          {packs.map((pack) => {
            const names = new Set(pack.styles.map((style) => style.title));
            const heading = names.size > 1 ? packOccasions[pack.occasion] : [...names][0];
            return (
              <div key={pack.slug} className="catChartPack">
                <div className="catChartName">
                  <h3>{heading}</h3>
                  <p>{guestLabel(pack.guests)}</p>
                </div>
                <ul>
                  {pack.styles.map((style) => (
                    <Setting key={style.key} style={style} label={names.size > 1 ? style.title : pack.styles.length > 1 ? style.name : ''} />
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      <section className="catSheet catEnd" aria-labelledby="cat-standards">
        <div className="catStandards">
          <header className="catHead">
            <h2 id="cat-standards">The standards behind the pieces</h2>
            <p>
              The partner that makes our tableware works to these. Not all of
              them cover areca.
            </p>
          </header>
          <ul>
            {PARTNER_STANDARDS.map((item) => (
              <li key={item.id}>
                <h3>{item.standard}</h3>
                <p>{item.title}</p>
                <p>{item.coversAreca ? 'Covers areca' : 'Does not cover areca'}</p>
                <p>Valid until {item.validUntil}</p>
              </li>
            ))}
          </ul>
          <p className="catNote">
            Food-contact testing for areca pieces is not yet complete. The US FDA
            entry is a third-party assessment, not an endorsement by the agency.
          </p>
        </div>
        <div className="catOrder">
          <h2>Tell us the occasion and the guest count</h2>
          <p>Choose a ready pack, or build one for a larger gathering.</p>
          <Link className="catPrintOnly" href="/">
            dine-dura.vercel.app
          </Link>
          <div className="catActions">
            <Link className="btn btn-light" href="/packs">
              Shop packs <ArrowRight size={17} />
            </Link>
            <Link className="link" href="/build-your-pack">
              Plan a bulk order
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
