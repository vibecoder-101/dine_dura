import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Download } from 'lucide-react';
import { DineDuraLogo } from '@/components/Logo';
import {
  catalogPacks,
  type CatalogPack,
  type TablewareMaterial,
} from '@/lib/catalogPacks';
import { readDb } from '@/lib/store';
import './catalog.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Catalog | Dine Dura',
  description:
    'Every Dine Dura pack on one page: what it is specially made with, the pieces inside and how many guests it serves.',
};

const PDF = '/downloads/Dine-Dura-Catalog.pdf';
const ROWS = '/images/catalog/rows/';
const ART = '/images/journey/';

const materials: Record<TablewareMaterial, { name: string; art: string }> = {
  areca: { name: 'areca palm leaf', art: 'palm' },
  sugarcane: { name: 'sugarcane fibre', art: 'cane' },
};

/** One horizontal row: words on the left, picture in the rounded shape. */
function Row({
  title,
  picture,
  alt,
  pill,
  href,
  action,
  eager,
  children,
}: {
  title: string;
  picture: string;
  alt: string;
  pill: string;
  href?: string;
  action?: string;
  eager?: boolean;
  children: ReactNode;
}) {
  return (
    <article className="catRow">
      <div className="catWords">
        <h3>{href ? <Link href={href}>{title}</Link> : title}</h3>
        {children}
        <div className="catFoot">
          <span className="catPill">{pill}</span>
          {action && (
            <span className="catAction" aria-hidden="true">
              {action} <ArrowRight size={17} />
            </span>
          )}
        </div>
      </div>
      <div className="catShape">
        <Image
          src={picture}
          alt={alt}
          fill
          loading={eager ? 'eager' : 'lazy'}
          sizes="(min-width: 900px) 48vw, 92vw"
        />
      </div>
    </article>
  );
}

function PackRow({ pack }: { pack: CatalogPack }) {
  const made = pack.made.map((id) => materials[id]);
  return (
    <Row
      title={pack.name}
      href={pack.href}
      action="View pack"
      picture={pack.picture}
      alt={'The ' + pack.name + ' box with the pieces that come inside'}
      pill={
        (pack.style ? pack.style + ' / ' : '') + pack.guests.join(' or ') + ' guests'
      }
    >
      {made.length > 0 && (
        <p className="catMade">
          <span aria-hidden="true">
            {made.map((m) => (
              <Image key={m.art} unoptimized src={ART + m.art + '.svg'} width={260} height={216} alt="" />
            ))}
          </span>
          Specially made with {made.map((m) => m.name).join(' and ')}
        </p>
      )}
      <p>{pack.text}</p>
      <dl>
        {pack.parts.map((part) => (
          <div key={part.material}>
            <dt>{part.material}</dt>
            <dd>{part.pieces.map((piece) => piece.replaceAll(' ', '\u00a0')).join(', ')}</dd>
          </div>
        ))}
      </dl>
    </Row>
  );
}

function CustomRow() {
  return (
    <Row
      title="CUSTOM PACK"
      href="/build-your-pack"
      action="Plan a custom pack"
      picture={ROWS + 'custom-pack.webp'}
      alt="An areca palm leaf plate and bowl with a white sugarcane plate and a paper cup"
      pill="4 guests or more"
    >
      <p className="catMade">
        <span aria-hidden="true">
          <Image unoptimized src={ART + 'palm.svg'} width={260} height={216} alt="" />
          <Image unoptimized src={ART + 'cane.svg'} width={260} height={216} alt="" />
        </span>
        Specially made with the material you choose
      </p>
      <p>
        Tell us your guest count and pick the plates, trays, bowls, cups and
        cutlery. We count and box them as one pack and reply with a price.
      </p>
    </Row>
  );
}

function Sheet({
  id,
  title,
  page,
  children,
}: {
  id: string;
  title: string;
  page: number;
  children: ReactNode;
}) {
  return (
    <section className="catSheet" id={id} aria-labelledby={id + '-title'}>
      <header className="catTop">
        <h2 id={id + '-title'}>{title}</h2>
        <div className="catPrintOnly">
          <DineDuraLogo variant="dark" />
        </div>
      </header>
      {children}
      <footer className="catPrintOnly catBase">
        <span>Dine Dura catalogue</span>
        <span>dine-dura.vercel.app</span>
        <span>{page}</span>
      </footer>
    </section>
  );
}

const capital = (words: string) => words[0].toUpperCase() + words.slice(1);

export default async function CatalogPage() {
  const packs = catalogPacks(await readDb());
  // Two packs share a page. The custom pack always comes last.
  const cards: (CatalogPack | null)[] = [...packs, null];
  const sheets = Array.from({ length: Math.ceil(cards.length / 2) }, (_, i) => {
    const pair = cards.slice(i * 2, i * 2 + 2);
    const kinds = [
      ...new Set(pair.map((pack) => pack?.occasion.replaceAll('-', ' ') ?? 'custom')),
    ];
    return { id: 'packs-' + (i + 1), pair, title: capital(kinds.join(' and ')) + ' packs' };
  });

  return (
    <div className="catPage">
      <section className="catSheet catCover">
        <div className="catCoverCopy">
          <div className="catPrintOnly">
            <DineDuraLogo variant="dark" />
          </div>
          <h1>Every pack, and what it is made with</h1>
          <p>
            The Dine Dura catalogue. Complete tableware packs in areca palm leaf
            and sugarcane fibre, counted and boxed for your guests.
          </p>
          <div className="catActions">
            <a className="btn btn-primary" href={PDF} download>
              Download PDF <Download size={17} />
            </a>
            <Link className="link" href="/packs">
              Shop packs <ArrowRight size={16} />
            </Link>
          </div>
          <nav className="catJump" aria-label="In this catalogue">
            {sheets.map((sheet) => (
              <a key={sheet.id} href={'#' + sheet.id}>
                {sheet.title}
              </a>
            ))}
          </nav>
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

      <Sheet id="materials" title="What our packs are made with" page={2}>
        <Row
          title="Areca palm leaf"
          picture={ROWS + 'plates-areca.webp'}
          alt="Three round areca palm leaf plates in 8, 10 and 12 inch"
          pill="8, 10 and 12 inch plates / 4 inch bowl"
          eager
        >
          <p>
            Pressed from the broad base of the leaf after it falls from the palm.
            The natural grain stays, so no two plates look the same.
          </p>
          <p>
            Best kept to dry snacks, prasad and short meals until food-contact
            testing is complete.
          </p>
        </Row>
        <Row
          title="Sugarcane fibre"
          picture={ROWS + 'plates-sugarcane.webp'}
          alt="Three round white sugarcane plates in 7, 10 and 11 inch"
          pill="7, 10 and 11 inch plates / 10 inch meal tray / 180 ml bowl"
        >
          <p>
            Moulded from bagasse, the fibre left after the juice is pressed out of
            the cane. White, light and rigid, with a raised rim.
          </p>
          <p>
            Cups are paper and cutlery is wood. Every box also has a waste bag for
            clearing up.
          </p>
        </Row>
      </Sheet>

      {sheets.map((sheet, i) => (
        <Sheet key={sheet.id} id={sheet.id} title={sheet.title} page={i + 3}>
          {sheet.pair.map((pack) =>
            pack ? <PackRow key={pack.name + pack.style} pack={pack} /> : <CustomRow key="custom" />,
          )}
        </Sheet>
      ))}
    </div>
  );
}
