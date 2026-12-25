'use client';

import {
  packMaterials,
  shopLabel,
  shopName,
} from '@/lib/catalogNames';
import { deliveryBox } from '@/lib/packaging';
import { descriptions, packView, settingImage } from '@/lib/studio';
import React, { Suspense, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { ArrowRight, Search, X } from 'lucide-react';
import { formatINR } from '@/lib/domain';
import {
  StaggerGroup,
  StaggerItem,
} from '@/components/MotionPrimitives';

interface OccasionItem {
  id: string;
  slug: string;
  name: string;
  shortTitle: string;
  description: string;
  badgeLabel: string;
}

interface PackageListItem {
  id: string;
  slug: string;
  name: string;
  badgeText: string;
  occasionSlug: string;
  tagline: string;
  studioImage: string;
  realImage: string;
  homeMaterialLabel: string;
  servingRangeLabel: string;
  minPrice: number;
  totalAvailable: number;
  variants: Array<{
    id: string;
    label: string;
    servesCount: number;
    basePrice: number;
    maxAvailablePacks: number;
    summaryText: string;
    hasMandatoryLiner: boolean;
    breakdown: { materialId: string }[];
  }>;
}

/** "Travel Pack" is listed as "Travel"; single-guest packs are called Solo. */
function packTab(o: OccasionItem) {
  return o.slug === 'individual' ? 'Solo' : o.shortTitle.replace(/ Pack$/, '');
}

function PacksCatalogContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const occasion = searchParams.get('occasion') || 'all';
  const initialQuery = searchParams.get('q') || '';

  const [occasions, setOccasions] = useState<OccasionItem[]>([]);
  const [result, setResult] = useState<{
    key: string;
    packages: PackageListItem[];
    failed?: boolean;
  }>();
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
      .then((d) => setOccasions(d.occasions || []));
  }, []);

  const params = new URLSearchParams();
  if (occasion && occasion !== 'all') params.set('occasion', occasion);
  if (material && material !== 'all') params.set('material', material);
  if (search.trim()) params.set('q', search.trim());

  const key = params.toString();
  const loading = result?.key !== key;
  const packages = result?.packages || [];
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/packages?' + key, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((d) => {
        if (!controller.signal.aborted)
          setResult({ key, packages: d.packages || [] });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setResult({ key, packages: [], failed: true });
      });
    return () => controller.abort();
  }, [key]);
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
    <div className="piecesPage min-h-screen">
      <section className="catalogBanner piecesIntro">
        <div>
          <h1 className="title-page">
            {activeOccasion ? packTab(activeOccasion) + ' Pack' : 'Tableware packs'}
          </h1>
          <p>
            {activeOccasion
              ? descriptions[activeOccasion.slug] || activeOccasion.description
              : 'Choose an occasion, then pick your guest count and see what is inside.'}
          </p>
        </div>
        <Link href="/build-your-pack" className="btn btn-outline">
          Build a custom pack <ArrowRight size={18} />
        </Link>
      </section>

      <section className="pieceWrap">
        <div className="pieceFilters">
          <div className="categoryTabs">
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
              placeholder="Search packs"
            />
          </label>
        </div>
        <div className="pieceSort">
          <span aria-live="polite">
            {loading
              ? 'Loading packs'
              : packages.length + (packages.length === 1 ? ' pack' : ' packs')}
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
          <div className="pieceGrid" aria-hidden="true">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="pieceTile animate-pulse" />
            ))}
          </div>
        ) : packages.length === 0 ? (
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
                router.replace('/packs', { scroll: false });
                setMaterial('all');
                setSearch('');
              }}
            >
              <X size={17} />
              Clear filters
            </button>
          </div>
        ) : (
          <StaggerGroup
            key={`${occasion}-${material}-${search}`}
            className="pieceGrid"
            stagger={0.04}
          >
            {packages.map((pkg) => {
              const view = packView(pkg.occasionSlug);
              const image =
                deliveryBox(pkg.variants[0]?.id) ||
                (view ? settingImage(view) : pkg.studioImage);
              return (
                <StaggerItem key={pkg.id} className="flex">
                  <article className="pieceCard">
                    <Link href={`/pack/${pkg.slug}`}>
                      <div className="pieceTile">
                        <Image
                          fill
                          unoptimized
                          src={image}
                          alt=""
                          className="object-cover"
                        />
                      </div>
                      <h2>{shopName(pkg.name)}</h2>
                      <p className="pieceSizes">
                        {packMaterials(pkg.variants)}
                        <br />
                        {shopLabel(pkg.servingRangeLabel)}
                      </p>
                      <div className="priceRow">
                        <span>
                          {pkg.variants.length > 1 ? 'From ' : ''}
                          <b>{formatINR(pkg.minPrice)}</b> / pack
                        </span>
                      </div>
                    </Link>
                  </article>
                </StaggerItem>
              );
            })}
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
