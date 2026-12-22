'use client';

import { packView } from '@/lib/studio';
import React, { Suspense, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { ArrowRight, Search, AlertCircle } from 'lucide-react';
import { formatINR } from '@/lib/domain';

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
  }>;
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
  const [showReal, setShowReal] = useState(false);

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
    <div className="bg-[#faf9f3] min-h-screen">
      {/* Header Banner */}
      <div className="w-full bg-[#0E1812] text-[#FBF9F5] catalogBanner py-14 border-b border-white/10">
        <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E0ECB7]">
              Shop by occasion
            </p>
            <h1 className="font-display text-3xl sm:text-5xl mt-2">
              {activeOccasion ? activeOccasion.name : 'Tableware packages'}
            </h1>
            <p className="mt-2 text-sm text-[#CFD9CA] max-w-2xl">
              {activeOccasion
                ? activeOccasion.description
                : 'Choose an occasion, then select your guest count and check what is inside.'}
            </p>
          </div>
          <Link
            href="/build-your-pack"
            className="inline-flex items-center gap-2 rounded-full bg-[#E0ECB7] hover:bg-[#EDF4DA] text-[#112418] px-5 py-2.5 text-xs font-bold self-start md:self-auto transition"
          >
            Build a custom pack <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 py-8">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
          <button
            type="button"
            onClick={() => selectOccasion('all')}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
              occasion === 'all'
                ? 'bg-[#173A24] text-white'
                : 'bg-white text-[#1F271E] border border-[#E0D8C9] hover:border-[#24532E]'
            }`}
          >
            All Occasions
          </button>
          {occasions.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => selectOccasion(o.slug)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                occasion === o.slug
                  ? 'bg-[#173A24] text-white'
                  : 'bg-white text-[#1F271E] border border-[#E0D8C9] hover:border-[#24532E]'
              }`}
            >
              {o.shortTitle}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#758073] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search packs, pooja, travel..."
                className="pl-9 pr-4 py-2 rounded-full bg-white border border-[#DFD7C8] text-xs text-[#1F271E] focus:outline-none focus:border-[#24532E] w-60"
              />
            </div>

            <select
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              className="rounded-full bg-white border border-[#DFD7C8] px-4 py-2 text-xs font-medium text-[#1F271E] focus:outline-none focus:border-[#24532E]"
            >
              <option value="all">All Materials</option>
              <option value="bagasse">Sugarcane Bagasse</option>
              <option value="areca">Areca Palm-Leaf (Provisional)</option>
              <option value="paper">Kraft Paper Cups</option>
            </select>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#3B443A] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showReal}
              onChange={(e) => setShowReal(e.target.checked)}
              className="accent-[#173A24] w-4 h-4"
            />
            Show client reference photos
          </label>
        </div>

        {/* Grid */}
        <div className="mt-8 pb-16">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-96 rounded-lg bg-white/70 animate-pulse border border-[#E6DFD2]"
                />
              ))}
            </div>
          ) : packages.length === 0 ? (
            <div className="rounded-lg bg-white border border-[#E6DFD2] p-12 text-center">
              <AlertCircle className="w-8 h-8 text-[#70401F] mx-auto mb-3" />
              <h3 className="font-display text-2xl text-[#173A24]">
                {result?.failed
                  ? 'Packages could not load'
                  : 'No matching packages'}
              </h3>
              <p className="mt-2 text-sm text-[#5A6358]">
                Try clearing filters or build a custom bundle tailored to your
                exact guest count.
              </p>
              <div className="mt-5 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    router.replace('/packs', { scroll: false });
                    setMaterial('all');
                    setSearch('');
                  }}
                  className="rounded-full border border-[#173A24] px-5 py-2 text-xs font-semibold text-[#173A24]"
                >
                  Reset Filters
                </button>
                <Link
                  href="/build-your-pack"
                  className="rounded-full bg-[#E0ECB7] px-5 py-2 text-xs font-bold text-[#112418]"
                >
                  Build Custom Pack →
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {packages.map((pkg) => {
                const view = packView(pkg.occasionSlug);
                const imgSrc = showReal
                  ? pkg.realImage
                  : view
                    ? '/images/atelier/' + view + '.webp'
                    : '/images/editorial/' + pkg.occasionSlug + '.jpg';
                return (
                  <Link
                    key={pkg.id}
                    href={`/pack/${pkg.slug}`}
                    className="group flex flex-col"
                  >
                    <div className="relative aspect-square rounded-md bg-[#EAE4D9] overflow-hidden">
                      <Image
                        fill
                        unoptimized
                        src={imgSrc}
                        alt={pkg.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      />
                    </div>

                    <div className="py-4">
                      <div className="flex items-center justify-between gap-3">
                        <h2 className="text-lg font-medium tracking-tight">
                          {pkg.name.replace(/^DD /, '')}
                        </h2>
                        <ArrowRight size={20} />
                      </div>
                      <p className="text-sm mt-2">
                        {pkg.servingRangeLabel} / {pkg.homeMaterialLabel}
                      </p>
                      <p className="font-semibold mt-3">
                        {pkg.variants.length > 1 ? 'From ' : ''}
                        {formatINR(pkg.minPrice)}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PacksPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F6F0E4] p-12 text-center text-sm text-[#5A6358]">
          Loading occasion catalogue…
        </div>
      }
    >
      <PacksCatalogContent />
    </Suspense>
  );
}
