'use client';

import { packMaterials, shopName } from '@/lib/catalogNames';
import { descriptions, guestSetting, packOccasions, packPoster } from '@/lib/studio';
import styles from './packs.module.css';
import React, { Suspense, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { ArrowRight, Search, Users, X } from 'lucide-react';
import { formatINR } from '@/lib/domain';
import {
  StaggerGroup,
  StaggerItem,
} from '@/components/MotionPrimitives';

interface OccasionItem {
  id: string;
  slug: string;
  shortTitle: string;
  description: string;
}

interface PackageListItem {
  slug: string;
  name: string;
  occasionSlug: string;
  tagline: string;
  studioImage: string;
  variants: Array<{
    label: string;
    edition?: string;
    sku: string;
    servesCount: number;
    basePrice: number;
    maxAvailablePacks: number;
    breakdown: {
      materialId: string;
      category: string;
      sku: string;
      quantityPerPack: number;
    }[];
  }>;
}

function packTab(o: OccasionItem) {
  return packOccasions[o.slug] || o.shortTitle.replace(/ Pack$/, '');
}

const order = Object.keys(packOccasions);
function rank(slug: string) {
  const index = order.indexOf(slug);
  return index < 0 ? order.length : index;
}

function packCards(pkg: PackageListItem, material: string) {
  const groups = new Map<string, PackageListItem['variants']>();
  for (const variant of pkg.variants) {
    if (material !== 'all' && !variant.breakdown.some((b) => b.materialId === 'mat-' + material)) continue;
    const key = variant.edition || '';
    const group = groups.get(key) ?? [];
    group.push(variant);
    groups.set(key, group);
  }

  return Array.from(groups, ([edition, variants]) => {
    variants.sort((a, b) => a.servesCount - b.servesCount);
    const available = variants.filter((v) => v.maxAvailablePacks > 0);
    const first = available.sort((a, b) => a.basePrice - b.basePrice)[0] ?? variants[0];
    const name = shopName(pkg.name);
    const style = pkg.occasionSlug === 'travel'
      ? (edition.startsWith('Circular') ? 'Round plate & bowl' : 'Meal tray')
      : pkg.occasionSlug === 'function' ? '' : edition;
    const title = style ? name + ' \u00b7 ' + style : name;
    const materials = packMaterials(variants);
    // A package tagline can mention other editions in the same family.
    const occasionText = pkg.tagline.replace(/\b(classic|mixed|elite)\b/gi, '');
    const setting = guestSetting(first);
    const guests = variants.map((v) => v.servesCount).join(' or ') +
      (variants.length === 1 && first.servesCount === 1 ? ' guest' : ' guests');
    return {
      title, materials, setting, guests,
      price: first.basePrice,
      available: first.maxAvailablePacks > 0,
      multiple: available.length > 1,
      image: packPoster(pkg.occasionSlug, edition) || pkg.studioImage,
      href: '/pack/' + pkg.slug + '?variant=' + encodeURIComponent(first.sku),
      keywords: [title, pkg.name, occasionText, pkg.occasionSlug, edition, materials,
        guests, setting, ...variants.map((v) => v.label)].join(' ').toLowerCase(),
    };
  });
}

function PacksCatalogContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const occasion = searchParams.get('occasion') || 'all';
  const initialQuery = searchParams.get('q') || '';

  const [occasions, setOccasions] = useState<OccasionItem[]>([]);
  const [result, setResult] = useState<{
    packages: PackageListItem[];
    failed?: boolean;
  }>();
  const [attempt, setAttempt] = useState(0);
  const [material, setMaterial] = useState('all');
  const [search, setSearch] = useState(initialQuery);

  const [previousQuery, setPreviousQuery] = useState(initialQuery);
  if (previousQuery !== initialQuery) {
    setPreviousQuery(initialQuery);
    setSearch(initialQuery);
  }
  useEffect(() => {
    fetch('/api/occasions')
      .then((r) => r.json())
      .then((d: { occasions: OccasionItem[] }) =>
        setOccasions(d.occasions.sort((a, b) => rank(a.slug) - rank(b.slug))),
      )
      .catch(() => setOccasions([]));
  }, []);

  const loading = !result;
  const terms = search.trim().toLowerCase().split(/\s+/);
  const cards = (result?.packages ?? [])
    .filter((pkg) => occasion === 'all' || pkg.occasionSlug === occasion)
    .sort((a, b) => rank(a.occasionSlug) - rank(b.occasionSlug))
    .flatMap((pkg) => packCards(pkg, material))
    .filter((card) => terms.every((term) => card.keywords.includes(term)));

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/packages', { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((d) => setResult({ packages: d.packages || [] }))
      .catch(() => {
        if (!controller.signal.aborted) setResult({ packages: [], failed: true });
      });
    return () => controller.abort();
  }, [attempt]);
  const activeOccasion = occasions.find((o) => o.slug === occasion);

  const selectOccasion = (slug: string) => {
    const next = new URLSearchParams();
    if (slug !== 'all') next.set('occasion', slug);
    if (search.trim()) next.set('q', search.trim());
    router.replace(`/packs${next.toString() ? `?${next.toString()}` : ''}`, {
      scroll: false,
    });
  };

  return (
    <div className={styles.page + " piecesPage min-h-screen"}>
      <section className="catalogBanner piecesIntro">
        <div>
          <h1 className="title-page">
            {activeOccasion ? packTab(activeOccasion) + ' Pack' : 'Tableware packs'}
          </h1>
          <p>
            {activeOccasion
              ? descriptions[activeOccasion.slug] || activeOccasion.description
              : 'Choose a set for your occasion. Each pack includes napkins or tissues and a waste bag.'}
          </p>
        </div>
        <Link href="/build-your-pack" className="btn btn-outline">
          Build a custom pack <ArrowRight size={18} />
        </Link>
      </section>

      <section className="pieceWrap">
        <div className="pieceFilters">
          <div className="categoryTabs" role="group" aria-label="Occasion">
            <button
              type="button"
              onClick={() => selectOccasion('all')}
              aria-pressed={occasion === 'all'}
            >
              All packs
            </button>
            {occasions.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => selectOccasion(o.slug)}
                aria-pressed={occasion === o.slug}
              >
                {packTab(o)}
              </button>
            ))}
          </div>
          <label>
            <Search size={18} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search packs"
              placeholder="Search packs or styles"
            />
          </label>
        </div>
        <div className="pieceSort">
          <select
            className={styles.occasion}
            aria-label="Occasion"
            value={occasion}
            onChange={(e) => selectOccasion(e.target.value)}
          >
            <option value="all">All occasions</option>
            {occasions.map((o) => (
              <option key={o.id} value={o.slug}>{packTab(o)}</option>
            ))}
          </select>
          <span aria-live="polite">
            {loading
              ? 'Loading packs'
              : cards.length + (cards.length === 1 ? ' pack style' : ' pack styles')}
          </span>
          <select
            value={material}
            onChange={(e) => setMaterial(e.target.value)}
            aria-label="Material"
          >
            <option value="all">All materials</option>
            <option value="bagasse">Sugarcane</option>
            <option value="areca">Areca palm leaf</option>
          </select>
        </div>

        {loading ? (
          <div className={styles.grid} aria-hidden="true">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="pieceTile packPoster animate-pulse" />
            ))}
          </div>
        ) : cards.length === 0 ? (
          <div className="noPieces">
            <h2 className="title-section">
              {result?.failed
                ? 'Packs could not load'
                : 'No packs match your selection'}
            </h2>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                if (result?.failed) {
                  setResult(undefined);
                  setAttempt((n) => n + 1);
                  return;
                }
                router.replace('/packs', { scroll: false });
                setMaterial('all');
                setSearch('');
              }}
            >
              {!result?.failed && <X size={17} />}
              {result?.failed ? 'Try again' : 'Clear filters'}
            </button>
          </div>
        ) : (
          <StaggerGroup className={styles.grid} stagger={0.025}>
            {cards.map((card) => (
              <StaggerItem key={card.href} className="flex">
                <Link href={card.href} className={styles.card}>
                  <div className={styles.art}>
                    <Image fill unoptimized src={card.image} alt="" />
                  </div>
                  <div className={styles.info}>
                    <h2>{card.title}</h2>
                    <div className={styles.meta}>
                      <Users size={16} aria-hidden="true" />
                      {card.guests}
                      <span>{card.materials}</span>
                    </div>
                    {card.setting && (
                      <p>Per guest &middot; {card.setting}</p>
                    )}
                  </div>
                  <div className={styles.bottom}>
                    {card.available ? (
                      <span>{card.multiple && 'From '}<strong>{formatINR(card.price)}</strong> / pack</span>
                    ) : <span>Sold out</span>}
                    <b>View pack <ArrowRight size={16} aria-hidden="true" /></b>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGroup>
        )}
      </section>
    </div>
  );
}

export default function PacksPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-paper p-12 text-center text-sm text-muted">
          Loading packs…
        </div>
      }
    >
      <PacksCatalogContent />
    </Suspense>
  );
}
