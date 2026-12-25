import { shopName } from '@/lib/catalogNames';
import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Leaf,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { customerText } from '@/lib/customerCopy';
import { readDb } from '@/lib/store';
import {
  MediaCurtain,
  Reveal,
} from '@/components/MotionPrimitives';
import { CertificationsShowcase } from '@/components/CertificationsShowcase';

export const dynamic = 'force-dynamic';

// Clean studio atelier imagery so every material card looks crisp, cohesive & editorial
const MATERIAL_VISUALS: Record<string, { main: string; ref?: string; refLabel?: string }> = {
  'mat-bagasse': {
    main: '/images/catalog/BAG-10-3CT.webp',
    ref: '/images/catalog/BAG-10-PLT.webp',
    refLabel: '10 inch sugarcane plate',
  },
  'mat-areca': {
    main: '/images/catalog/ARE-12-PLT.webp',
    ref: '/images/catalog/ARE-4-BWL.webp',
    refLabel: '4 inch areca bowl',
  },
  'mat-paper': {
    main: '/images/catalog/CUP-210-RIP.webp',
    ref: '/images/catalog/CUP-150-DW.webp',
    refLabel: '150 ml double-wall cup',
  },
  'mat-wood': {
    main: '/images/catalog/CUT-SPN-140.webp',
    ref: '/images/catalog/CUT-FRK-140.webp',
    refLabel: '140 mm wooden fork',
  },
  'mat-tissue': {
    main: '/images/catalog/NAP-TBL.webp',
  },
  'mat-liner': {
    main: '/images/catalog/waste-bag.svg',
  },
};

export default async function MaterialsPage() {
  const db = await readDb();

  return (
    <div className="bg-paper min-h-screen pb-20">
      {/* Hero */}
      <section className="w-full bg-forest text-cream catalogBanner py-16 border-b border-white/10">
        <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16">
          <Reveal y={10}>
            <span className="eyebrow eyebrow-light">
              Our materials
            </span>
          </Reveal>
          <Reveal delay={0.05} y={14}>
            <h1 className="title-page mt-2 max-w-3xl">
              From plant to plate
            </h1>
          </Reveal>
          <Reveal delay={0.14} y={12}>
            <p className="mt-2 text-base text-cream-muted max-w-2xl">
              Explore the fibres, leaves and paper behind each piece. Check the material and lining of each item before choosing how to dispose of it.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Material Deep-Dive Cards */}
      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 py-12 space-y-8">
        <CertificationsShowcase />
        {db.materials.map((mat) => {
          const vis = MATERIAL_VISUALS[mat.id];
          const mainSrc = vis?.main || mat.image;
          const refSrc = vis?.ref;
          return (
            <Reveal key={mat.id} y={24}>
              <section
                id={mat.slug}
                className="scroll-mt-24 card overflow-hidden grid grid-cols-1 lg:grid-cols-12"
              >
                <div className="lg:col-span-4 bg-sand p-6 flex flex-col justify-between gap-4">
                  <MediaCurtain className="aspect-[4/3] rounded-xl overflow-hidden bg-tile">
                    <img
                      src={mainSrc}
                      alt={shopName(mat.name)}
                      className="w-full h-full object-contain"
                    />
                  </MediaCurtain>
                {refSrc && (
                  <div className="flex items-center gap-3.5 bg-white rounded-xl p-2.5 border border-line">
                    <div className="w-14 h-14 rounded-lg overflow-hidden bg-sand shrink-0 flex items-center justify-center">
                      <img
                        src={refSrc}
                        alt={vis?.refLabel || mat.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="text-xs text-muted">
                      <div className="font-semibold text-ink">
                        {vis?.refLabel || 'Product detail'}
                      </div>
                      Made from the same material
                    </div>
                  </div>
                )}
              </div>

              <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="eyebrow">
                      <Leaf className="w-4 h-4" /> Material family
                    </div>
                    <span
                      className={`badge ${
                        mat.verificationStatus === 'verified'
                          ? 'bg-sage text-leaf'
                          : 'bg-clay-tint text-clay border border-clay-line'
                      }`}
                    >
                      {mat.verificationStatus === 'verified' ? (
                        <>
                          <ShieldCheck className="w-3.5 h-3.5" /> Material confirmed
                        </>
                      ) : (
                        <>
                          <HelpCircle className="w-3.5 h-3.5" /> Some details not yet confirmed
                        </>
                      )}
                    </span>
                  </div>

                  <h2 className="title-section text-ink mt-2">{shopName(mat.name)}</h2>
                  <p className="text-sm font-medium text-leaf mt-1">{customerText(mat.tagline)}</p>
                  <p className="text-base text-ink mt-3 leading-relaxed">{customerText(mat.description)}</p>
                  <p className="text-sm text-muted mt-2 leading-relaxed">{customerText(mat.sourceStory)}</p>

                  {mat.safetyNotice && (
                    <div className="mt-4 rounded-lg bg-clay-tint border border-clay-line p-4 flex items-start gap-3">
                      <ShieldAlert className="w-5 h-5 text-clay shrink-0 mt-0.5" />
                      <div className="text-sm text-clay leading-relaxed">
                        <h3 className="font-bold">Safety note</h3>
                        <p className="mt-1">{customerText(mat.safetyNotice)}</p>
                        {mat.id === 'mat-areca' && (
                          <a
                            href="https://www.accessdata.fda.gov/cms_ia/importalert_1139.html"
                            target="_blank"
                            rel="noreferrer"
                            className="mt-2 inline-block font-semibold underline underline-offset-4"
                          >
                            Read the FDA import alert
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-lg bg-sage/70 border border-line p-4">
                      <div className="text-sm font-semibold text-ink flex items-center gap-1.5 mb-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-leaf" /> Material details
                      </div>
                      <ul className="space-y-1.5 text-sm text-ink">
                        {mat.approvedClaims.map((c, i) => (
                          <li key={i}>• {customerText(c)}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-lg bg-paper border border-line p-4">
                      <div className="text-sm font-semibold text-clay flex items-center gap-1.5 mb-2">
                        <HelpCircle className="w-3.5 h-3.5" /> Not yet confirmed
                      </div>
                      <ul className="space-y-1.5 text-sm text-muted">
                        {mat.pendingClaims.map((c, i) => (
                          <li key={i}>• {customerText(c)}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-line grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-muted">
                  <div>
                    <span className="font-bold text-ink">How to use: </span>
                    {customerText(mat.useGuidance)}
                  </div>
                  <div>
                    <span className="font-bold text-ink">After use: </span>
                    {customerText(mat.disposalGuidance)}
                  </div>
                </div>
              </div>
              </section>
            </Reveal>
          );
        })}

        <div className="flex justify-center pt-2">
          <Link
            href="/packs"
            className="btn btn-primary"
          >
            Browse packages <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
