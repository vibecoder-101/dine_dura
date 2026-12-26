import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowDown, ArrowUpRight, ChevronDown, ClipboardCheck, Download, HandHeart,
  Leaf, Lightbulb, PackageCheck, Sprout, Truck, Utensils,
} from 'lucide-react';
import { CatalogModeShell } from '@/components/catalog/CatalogModeShell';
import { MaterialJourneyArcs } from '@/components/catalog/MaterialJourneyArcs';
import { DineDuraLogo } from '@/components/Logo';
import { Reveal } from '@/components/MotionPrimitives';
import {
  catalogPacks, contentsOf, gathering, materialsOf, type CatalogPack,
} from '@/lib/catalogPacks';
import { readDb } from '@/lib/store';
import './catalog.css';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Tableware catalogs | Dine Dura',
  description: 'Follow the journey from sugarcane and areca palm to the table. Explore Dine Dura occasion packs, compare guest counts and download both catalogs.',
};

const values = [
  [Lightbulb, 'Innovation', 'One picnic, two ways to serve it. Choose a divided tray or a plate and a separate bowl.'],
  [HandHeart, 'Customer commitment', 'Tell us your menu and guest count. We can tailor the pieces and quote for the whole gathering.'],
  [ClipboardCheck, 'Quality', 'We check the pieces against the pack list, down to the last spoon, before we close the box.'],
  [Leaf, 'Sustainability', 'We choose fibre left after juicing sugarcane and sheaths that fall naturally from areca palms.'],
] as const;

const journey = [
  [PackageCheck, 'Count and pack', 'We count the tableware for your guests, then add cutlery, napkins or tissues and a waste bag.'],
  [Truck, 'Deliver together', 'The pieces travel in one box. Take it to the function hall, the temple courtyard or your picnic spot.'],
  [Utensils, 'Gather and serve', 'Set a place for each person. After the last serving, use the bag to collect the used pieces.'],
] as const;

const sectionNames: Record<string, string> = {
  'meal-classic': 'Meal party packs',
  'meal-elite': 'Meals & functions',
  function: 'Functions & snacks',
  'snacks-classic': 'Snacks party packs',
  pooja: 'Pooja & prasad',
  'travel-3ct': 'Travel packs',
  family: 'Family & custom packs',
};

function Opening({ bleached }: { bleached: boolean }) {
  const file = bleached ? 'Dine-Dura-Bleached-Catalogue.pdf' : 'Dine-Dura-Catalog.pdf';
  return (
    <section className="catSheet catCover">
      <div className="catIntro">
        <div className="catPrintLogo"><DineDuraLogo variant="dark" /></div>
        <div className="catMasthead">
          <span className="catEyebrow">{bleached ? 'Occasion packs · Bleached edition' : 'Occasion pack catalog'}</span>
          <h1>{bleached ? <>Complete packs for <em>every gathering</em></> : <>A table for <em>every occasion</em></>}</h1>
        </div>
        <p>{bleached
          ? 'Tableware, cups, cutlery and waste bags — counted for 4 to 50 guests across family meals, functions, poojas and travel.'
          : 'A first birthday, a temple gathering, a lunch stop in the hills. We count and pack the tableware for the people you bring together.'}</p>
        <div className="catActions">
          <a href={'/downloads/' + file} download className="btn btn-primary">Download {bleached ? 'bleached' : 'full'} PDF <Download size={17} /></a>
          <a href="#collection" className="link">Browse packs <ArrowDown size={16} /></a>
        </div>
      </div>
      <Image className={bleached ? 'catHero catHeroWhite' : 'catHero'} width={1536} height={1024} preload sizes="(min-width: 900px) 55vw, 100vw"
        src={gathering(bleached ? 'white-cover' : 'festive-lunch')}
        alt={bleached ? 'Sharing idlis on the veranda with dosa, vada, chutney and coffee in white sugarcane tableware and kraft cups.' : 'A woman sets down a plate of pulihora and garelu at a festive Telugu lunch.'} />
      <div className="catRibbon">Areca palm leaf <i /> Sugarcane fibre <i /> Paper cups <i /> Wooden cutlery</div>
    </section>
  );
}

function Story() {
  return (
    <section className="catSheet catStory">
      <div className="catPortrait">
        <Image src={gathering('story')} width={1024} height={1536} alt="A granddaughter serving her grandmother pulihora in a courtyard." sizes="(min-width: 900px) 40vw, 100vw" />
        <Reveal y={16} className="catLetter print:opacity-100! print:transform-none!">
          <span className="catEyebrow">Our story</span>
          <h2>A seat for <em>the host.</em></h2>
          <p>The rice is hot. Someone asks for a second helping. Just as the family settles down, the person who brought everyone together is back in the kitchen looking for another bowl.</p>
          <p>At Dine Dura, we plan for that bowl. We start with what you’re serving and how many people are coming, so there’s a place at the table for you, too.</p>
          <div className="catPrinciples">
            <div><h3>Our vision</h3><p>A greener tomorrow, one dining moment at a time. We want plant-based tableware to be an easy choice for every gathering.</p></div>
            <div><h3>Our mission</h3><p>Bring the right pieces together in one counted box, from a meal for four to a function for fifty.</p></div>
          </div>
          <div className="catFounder">Dr. Uma Devi <span>Founder, Dine Dura</span></div>
        </Reveal>
      </div>
      <Reveal y={16} className="print:opacity-100! print:transform-none!">
        <section className="catValues">
          <h3 className="catEyebrow">Our values</h3>
          <div>
            {values.map(([Icon, title, text]) => (
              <div key={title}>
                <Icon aria-hidden="true" strokeWidth={1.45} />
                <h4>{title}</h4><p>{text}</p>
              </div>
            ))}
          </div>
        </section>
      </Reveal>
    </section>
  );
}

function Journey({ bleached }: { bleached: boolean }) {
  return (
    <section className="catSheet catJourney">
      <Reveal y={16} className="print:opacity-100! print:transform-none!">
        <span className="catEyebrow">The journey</span>
        <h2>Two plants. <em>One box.</em></h2>
      </Reveal>
      <div className="catOrigins">
        <div>
          <Image src={gathering('cane')} width={1536} height={1024} sizes="(min-width: 900px) 44vw, 92vw" alt="A spoonful of upma from a divided white tray beside freshly cut sugarcane." />
          <h3>Sugarcane fibre</h3>
          <p>Pressing sugarcane for juice leaves a fibre called bagasse. The fibres become a soft pulp. Heat and pressure shape it into plates, bowls and trays with a place for each chutney.</p>
        </div>
        <div>
          <Image src={gathering('areca-sweets')} width={1536} height={1024} sizes="(min-width: 900px) 44vw, 92vw" alt="A woman picks up a laddu from a pressed areca plate filled with sweets and murukku." />
          <h3>Areca palm leaf</h3>
          <p>The broad base of an areca leaf falls away from the palm naturally. Each sheath is washed, dried and pressed in a heated mould. The lines beneath the sweets are the grain of the leaf.</p>
        </div>
      </div>
      <Reveal y={16} delay={0.08} className="print:opacity-100! print:transform-none!">
        <ol className="catSteps">
          {journey.map(([Icon, title, text]) => (
            <li key={title}>
              <Icon aria-hidden="true" strokeWidth={1.45} />
              <h4>{title}</h4><p>{text}</p>
            </li>
          ))}
        </ol>
      </Reveal>
      <p className="catNote">
        {bleached && 'This edition includes packs with white sugarcane pieces. Please confirm the bleaching process with Dine Dura before ordering. '}
        Food-contact testing for areca pieces is pending. <Link href="/materials#areca-palm-leaf">Read the material guidance.</Link>
        {' '}The scenes illustrate serving ideas. Food and decorations are not included. Box designs may vary.
      </p>
    </section>
  );
}

function Counts({ pack }: { pack: CatalogPack }) {
  return (
    <details className="catCounts">
      <summary>See quantities <ChevronDown size={16} aria-hidden="true" /></summary>
      <table>
        <thead><tr><th scope="col">Inside the box</th>
          {pack.sizes.map(size => <th scope="col" key={size.guests}>{size.guests} guests</th>)}
        </tr></thead>
        <tbody>
          {contentsOf(pack).map(piece => (
            <tr key={piece.sku}>
              <th scope="row">{piece.name}</th>
              {piece.counts.map((count, i) => <td key={pack.sizes[i].guests}>{count}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

function PackRow({ pack }: { pack: CatalogPack | null }) {
  const href = pack?.href ?? '/build-your-pack';
  const name = pack?.name ?? 'CUSTOM PACK';
  const made = pack?.made.map(m => m === 'areca' ? 'areca palm leaf' : 'sugarcane fibre');
  const material = made?.length ? made.join(' and ') : 'your choice of sugarcane fibre or areca palm leaf';
  const groups = pack ? materialsOf(pack) : [
    { label: 'Tableware', pieces: ['plates', 'trays and bowls'] },
    { label: 'Paper', pieces: ['cups and napkins'] },
    { label: 'Wood', pieces: ['spoons and forks'] },
  ];

  return (
    <article className="catPack" id={pack?.key ?? 'custom'}>
      <div className="catWords">
        <h3><Link href={href}>{name}</Link></h3>
        <div className="catMaterial"><Sprout aria-hidden="true" strokeWidth={1.6} />Specially made with {material}.</div>
        <p>{pack?.text ?? 'Serving a menu of your own? Choose the pieces, tell us how many people are coming and we’ll quote for the whole pack.'}</p>
        <dl>
          {groups.map(({ label, pieces }) => (
            <div key={label}><dt>{label}</dt><dd>{pieces.join(', ')}</dd></div>
          ))}
        </dl>
        <div className="catFoot">
          <span>{pack?.style && pack.style + ' · '}{pack ? pack.sizes.map(s => s.guests).join(' or ') + ' guests' : '4 guests or more'}</span>
          <Link className="link" href={href}>{pack ? 'View pack' : 'Build your pack'} <ArrowUpRight size={16} /></Link>
        </div>
        {pack && <Counts pack={pack} />}
      </div>
      <Link href={href} className="catScene">
        <Image src={pack?.picture ?? gathering('custom')} width={1536} height={1024}
          alt={pack?.alt ?? 'A custom breakfast pack with idlis, dosa and coffee for an outdoor team gathering.'}
          sizes="(min-width: 1600px) 775px, (min-width: 900px) 48vw, 92vw" />
      </Link>
    </article>
  );
}

const FULL_PDF_PAGES = [
  { src: '/images/catalog/pdf-pages/full/01.webp', label: 'Cover' },
  { src: '/images/catalog/pdf-pages/full/02.webp', label: 'Sugarcane bagasse arc' },
  { src: '/images/catalog/pdf-pages/full/03.webp', label: 'Areca palm leaf arc' },
  { src: '/images/catalog/pdf-pages/full/04.webp', label: 'Our story & values' },
  { src: '/images/catalog/pdf-pages/full/05.webp', label: 'Two plants, one box' },
  { src: '/images/catalog/pdf-pages/full/06.webp', label: 'Meal party packs' },
  { src: '/images/catalog/pdf-pages/full/07.webp', label: 'Meals & functions' },
  { src: '/images/catalog/pdf-pages/full/08.webp', label: 'Snacks party packs' },
  { src: '/images/catalog/pdf-pages/full/09.webp', label: 'Pooja & prasad' },
  { src: '/images/catalog/pdf-pages/full/10.webp', label: 'Travel packs' },
  { src: '/images/catalog/pdf-pages/full/11.webp', label: 'Family & custom packs' },
];

const BLEACHED_PDF_PAGES = [
  { src: '/images/catalog/pdf-pages/bleached/01.webp', label: 'Cover' },
  { src: '/images/catalog/pdf-pages/bleached/02.webp', label: 'Sugarcane bagasse arc' },
  { src: '/images/catalog/pdf-pages/bleached/03.webp', label: 'Areca palm leaf arc' },
  { src: '/images/catalog/pdf-pages/bleached/04.webp', label: 'Our story & values' },
  { src: '/images/catalog/pdf-pages/bleached/05.webp', label: 'Two plants, one box' },
  { src: '/images/catalog/pdf-pages/bleached/06.webp', label: 'Meal party packs' },
  { src: '/images/catalog/pdf-pages/bleached/07.webp', label: 'Functions & snacks' },
  { src: '/images/catalog/pdf-pages/bleached/08.webp', label: 'Pooja & prasad' },
  { src: '/images/catalog/pdf-pages/bleached/09.webp', label: 'Travel packs' },
  { src: '/images/catalog/pdf-pages/bleached/10.webp', label: 'Family & custom packs' },
];

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ edition?: string }>;
}) {
  const bleached = (await searchParams).edition === 'bleached';
  const pdfUrl = bleached
    ? '/downloads/Dine-Dura-Bleached-Catalogue.pdf'
    : '/downloads/Dine-Dura-Catalog.pdf';
  const pdfPages = bleached ? BLEACHED_PDF_PAGES : FULL_PDF_PAGES;
  const editionLabel = bleached ? 'Bleached edition' : 'Full catalog';
  const packs = catalogPacks(await readDb(), bleached);
  const entries = [...packs, null];
  const spreads = Array.from({ length: Math.ceil(entries.length / 2) }, (_, i) => {
    const pair = entries.slice(2 * i, 2 * i + 2);
    const key = pair[0]?.key ?? 'custom';
    return { pair, key, title: sectionNames[key] ?? (pair[0] ? 'Occasion packs' : 'Custom packs') };
  });

  return (
    <CatalogModeShell
      bleached={bleached}
      editionLabel={editionLabel}
      pdfUrl={pdfUrl}
      pdfPages={pdfPages}
    >
      <div className="catPage" data-edition={bleached ? 'Bleached catalog' : 'Full catalog'}>
        <Opening bleached={bleached} />
        <MaterialJourneyArcs bleached={bleached} />
        <Story />
        <Journey bleached={bleached} />
        <nav className="catIndex" id="collection" aria-label="Browse by occasion">
          {spreads.map(({ key, title }) => <a key={key} href={'#spread-' + key}>{title}</a>)}
        </nav>
        {spreads.map(({ pair, key, title }) => (
          <section className="catSheet catSpread" key={key} id={'spread-' + key}>
            <header>
              <h2>{title}</h2>
              <DineDuraLogo variant="dark" />
            </header>
            {pair.map(pack => <PackRow key={pack?.key ?? 'custom'} pack={pack} />)}
          </section>
        ))}
        <div className="catEnd">
          <Link href="/packs" className="btn btn-primary">Shop all packs <ArrowUpRight size={16} /></Link>
          <Link href="/build-your-pack" className="link">Plan a custom pack <ArrowUpRight size={16} /></Link>
        </div>
      </div>
    </CatalogModeShell>
  );
}
