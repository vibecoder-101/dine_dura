'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Leaf,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

const HERO_SLIDES = [
  {
    id: '01',
    eyebrow: 'SUSTAINABLE DINING, FOR A CLEANER TOMORROW',
    title: 'Eco-Tableware for Every Occasion',
    subtitle:
      'Curated, ready-to-use packages crafted from Sugarcane Bagasse and Areca Palm-Leaf — every pack delivered with a dustbin liner included.',
    primaryHref: '/packs',
    primaryLabel: 'Explore Packages',
    secondaryHref: '/products',
    secondaryLabel: 'View Products',
    image: '/images/studio/hero-composition.png',
    imageAlt: 'Sugarcane bagasse plate, 3-compartment tray, Areca palm-leaf plate, ripple cup, bowl and wooden cutlery',
  },
  {
    id: '02',
    eyebrow: 'TRAVEL · PICNIC · ROAD TRIPS',
    title: 'Travel Light. Clean Up Effortlessly.',
    subtitle:
      'Our confirmed 4-person DD Travel Pack pairs 10" 3-compartment bagasse trays, wooden cutlery, pocket tissues and a waste disposal bag inside one carry-ready box.',
    primaryHref: '/pack/dd-travel-pack',
    primaryLabel: 'Shop Travel Pack — ₹149',
    secondaryHref: '/packs?occasion=travel',
    secondaryLabel: 'All Travel Kits',
    image: '/images/studio/hero-composition.png',
    imageAlt: 'DINE DURA travel pack eco tableware',
  },
  {
    id: '03',
    eyebrow: 'POOJA · PRASAD · FUNCTIONS',
    title: 'Complete Sets for Gatherings & Rituals',
    subtitle:
      'Pre-counted kits for 15, 25, 50 or custom guest counts. Compare Classic Bagasse, Elite Areca, and Eco Fusion editions with exact contents before you buy.',
    primaryHref: '/packs?occasion=meal',
    primaryLabel: 'Explore Event Packs',
    secondaryHref: '/build-your-pack',
    secondaryLabel: 'Build Custom Pack',
    image: '/images/studio/hero-composition.png',
    imageAlt: 'DINE DURA feast and pooja tableware',
  },
];

export function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const slide = HERO_SLIDES[index];

  const prev = () => setIndex((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const next = () => setIndex((i) => (i + 1) % HERO_SLIDES.length);

  return (
    <section className="relative overflow-hidden bg-[#122619] text-[#F6F0E4]">
      {/* Right-aligned studio tableware visual softly blended into deep botanical background */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute right-0 top-0 bottom-0 w-full lg:w-[68%] opacity-90 bg-no-repeat bg-cover bg-center"
          style={{ backgroundImage: `url('${slide.image}')` }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, #112418 0%, #112418 32%, rgba(17,36,24,0.82) 50%, rgba(17,36,24,0.18) 78%, rgba(17,36,24,0.38) 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-28"
          style={{
            background: 'linear-gradient(180deg, rgba(17,36,24,0) 0%, #223526 100%)',
          }}
        />
      </div>

      <div className="relative max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:pt-20 sm:pb-20 lg:min-h-[520px] flex flex-col justify-between">
        <div className="max-w-[540px]">
          <p className="text-[11px] sm:text-xs font-medium tracking-[0.22em] uppercase text-[#CFE84F]/90 mb-4">
            {slide.eyebrow}
          </p>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[60px] font-semibold leading-[1.06] tracking-[-0.01em] text-[#FAF6EE]">
            {slide.title}
          </h1>

          <p className="mt-5 text-sm sm:text-base text-[#D7E0D2] leading-relaxed max-w-[460px]">
            {slide.subtitle}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <Link
              href={slide.primaryHref}
              className="inline-flex items-center gap-2 rounded-full bg-[#CFE84F] hover:bg-[#DCF269] text-[#112418] px-6 py-3 text-sm font-semibold shadow-lg transition transform hover:-translate-y-0.5"
            >
              {slide.primaryLabel}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href={slide.secondaryHref}
              className="inline-flex items-center gap-2 rounded-full border border-white/45 bg-white/5 hover:bg-white/15 text-[#FAF6EE] px-6 py-3 text-sm font-medium transition"
            >
              {slide.secondaryLabel}
            </Link>
          </div>
        </div>

        {/* Bottom trust strip + carousel pagination matching screenshot */}
        <div className="mt-12 pt-5 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-[#E4EAD9]">
            <span className="inline-flex items-center gap-2">
              <Leaf className="w-4 h-4 text-[#CFE84F]" />
              <span>Plant-Based Materials</span>
            </span>
            <Link href="/materials" className="inline-flex items-center gap-2 hover:text-[#CFE84F] transition">
              <ShieldCheck className="w-4 h-4 text-[#CFE84F]" />
              <span>SKU-Level Verification</span>
            </Link>
            <span className="inline-flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-[#CFE84F]" />
              <span>Dustbin Liner Included</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <PackageCheck className="w-4 h-4 text-[#CFE84F]" />
              <span>Complete Packages</span>
            </span>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <span className="text-xs font-medium tracking-widest text-[#DCE5D5]">
              {slide.id}
            </span>
            <div className="w-16 h-[2px] bg-white/25 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#CFE84F] transition-all duration-300"
                style={{ width: `${((index + 1) / HERO_SLIDES.length) * 100}%` }}
              />
            </div>
            <span className="text-xs text-white/60">0{HERO_SLIDES.length}</span>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous slide"
              className="w-8 h-8 rounded-full border border-white/35 bg-[#112418]/40 hover:bg-white/15 flex items-center justify-center transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next slide"
              className="w-8 h-8 rounded-full border border-white/35 bg-[#112418]/40 hover:bg-white/15 flex items-center justify-center transition"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HomePincodeChecker() {
  const [pin, setPin] = useState('500033');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ serviceable: boolean; message: string } | null>(null);

  const check = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`/api/pincode?code=${encodeURIComponent(pin)}`);
      const data = await res.json();
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl bg-white border border-[#E5DED0] p-6 shadow-sm">
      <div className="flex items-center gap-2 text-[#173A24] font-semibold text-sm">
        <MapPin className="w-4 h-4 text-[#24532E]" />
        Check Delivery Eligibility
      </div>
      <p className="mt-1 text-xs text-[#5A6358]">
        Try <button type="button" onClick={() => setPin('500033')} className="underline text-[#24532E]">500033</button> (Hyderabad),{' '}
        <button type="button" onClick={() => setPin('560001')} className="underline text-[#24532E]">560001</button> (Bengaluru), or{' '}
        <button type="button" onClick={() => setPin('400001')} className="underline text-[#24532E]">400001</button> (Mumbai).
      </p>
      <form onSubmit={check} className="mt-3 flex gap-2">
        <input
          type="text"
          maxLength={6}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
          placeholder="6-digit pincode"
          className="flex-1 rounded-full border border-[#D7CFC0] bg-[#FAF7F2] px-4 py-2 text-sm text-[#1F271E] focus:outline-none focus:border-[#24532E]"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-[#173A24] hover:bg-[#24532E] text-white px-5 py-2 text-xs font-semibold transition"
        >
          {loading ? 'Checking…' : 'Check'}
        </button>
      </form>
      {result && (
        <div
          className={`mt-3 flex items-start gap-2 rounded-xl px-3 py-2 text-xs ${
            result.serviceable
              ? 'bg-[#EAF1E7] text-[#173A24]'
              : 'bg-amber-50 text-amber-900 border border-amber-200'
          }`}
        >
          {result.serviceable ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#24532E]" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          )}
          <span>{result.message}</span>
        </div>
      )}
    </div>
  );
}
