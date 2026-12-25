'use client';

import Link from 'next/link';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import {
  HairlineDraw,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from './MotionPrimitives';

export interface PartnerStandardInfo {
  id: string;
  standard: string;
  title: string;
  scopeSummary: string;
  coversAreca: boolean;
  validUntil: string;
  note?: string;
}

export const PARTNER_STANDARDS: PartnerStandardInfo[] = [
  {
    id: 'fssc-22000',
    standard: 'FSSC 22000:2018',
    title: 'Food Safety System',
    validUntil: 'April 2029',
    scopeSummary:
      'Sugarcane bagasse tableware & takeaways, disposable paper cups, paper & compostable PLA/CPLA cutlery.',
    coversAreca: false,
  },
  {
    id: 'iso-9001',
    standard: 'ISO 9001:2015',
    title: 'Quality Management System',
    validUntil: 'September 2028',
    scopeSummary:
      'Sugarcane bagasse tableware, paper cups, Areca tableware, and paper/PLA cutlery.',
    coversAreca: true,
  },
  {
    id: 'ce',
    standard: 'CE Compliance',
    title: 'Quality System Compliance',
    validUntil: 'September 2028',
    scopeSummary:
      'Sugarcane bagasse tableware, paper cups, Areca tableware, and paper/PLA cutlery.',
    coversAreca: true,
  },
  {
    id: 'us-fda',
    standard: 'US FDA Conformity',
    title: 'Third-Party Conformity Assessment',
    validUntil: 'April 2029',
    scopeSummary:
      'Sugarcane bagasse tableware & takeaways, paper cups, paper & compostable PLA/CPLA cutlery.',
    coversAreca: false,
    note: 'Third-party conformity assessment — not a direct US FDA agency endorsement.',
  },
];

/** Info-only manufacturing partner standards section for /materials (no certificate images shared) */
export function CertificationsShowcase() {
  return (
    <section
      id="certifications"
      className="scroll-mt-24 card p-6 sm:p-10"
      aria-labelledby="cert-heading"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6">
        <div>
          <Reveal y={10}>
            <span className="eyebrow">
              <ShieldCheck className="w-4 h-4" /> Manufacturing partner standards
            </span>
          </Reveal>
          <Reveal delay={0.05} y={14}>
            <h2 id="cert-heading" className="title-section text-ink mt-2">
              Quality &amp; food-safety standards
            </h2>
          </Reveal>
          <Reveal delay={0.1} y={12}>
            <p className="mt-2 text-sm text-muted max-w-2xl leading-relaxed">
              Our manufacturing partner works to the standards below. Check the scope of each one, as some do not cover areca palm-leaf items.
            </p>
          </Reveal>
        </div>
      </div>

      <HairlineDraw className="h-px w-full bg-line mb-7" />

      <StaggerGroup
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
        stagger={0.06}
      >
        {PARTNER_STANDARDS.map((item) => (
          <StaggerItem key={item.id}>
            <div className="h-full flex flex-col justify-between rounded-xl bg-paper border border-line p-5 gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="w-9 h-9 rounded-lg bg-sage text-ink flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-medium text-muted">
                    Valid thru {item.validUntil}
                  </span>
                </div>

                <h3 className="title-card text-ink mt-4">
                  {item.standard}
                </h3>
                <p className="mt-1 text-sm font-semibold text-ink">
                  {item.title}
                </p>
                <p className="mt-2.5 text-sm text-muted leading-relaxed">
                  {item.scopeSummary}
                </p>
                {item.note && (
                  <p className="mt-2.5 text-xs text-clay leading-snug">
                    {item.note}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-line text-xs text-muted">
                <span className="font-semibold text-ink">Scope: </span>
                {item.coversAreca ? 'Bagasse, Paper & Areca' : 'Bagasse & Paper (not Areca)'}
              </div>
            </div>
          </StaggerItem>
        ))}
      </StaggerGroup>

      <p className="mt-5 text-xs text-muted leading-relaxed">
        FSSC 22000 and US FDA conformity cover sugarcane bagasse, paper cups and paper cutlery. They do not cover areca palm-leaf items. This is a summary, and certificate copies are not published here.
      </p>
    </section>
  );
}

/** Minimal editorial standards trust strip for / & /about (info only) */
export function CertificationsStrip() {
  return (
    <section
      className="w-full bg-paper border-t border-line py-12"
      aria-label="Manufacturing partner standards"
    >
      <div className="max-w-[1560px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="eyebrow">
              Manufacturing partner standards
            </div>
            <p className="text-sm text-muted mt-1">
              Standards our manufacturing partner works to. Some do not cover areca items.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
            {PARTNER_STANDARDS.map((item) => (
              <Link
                key={item.id}
                href="/materials#certifications"
                className="inline-flex items-center gap-2 text-sm font-semibold text-pine hover:underline underline-offset-4"
              >
                <ShieldCheck className="w-4 h-4 text-leaf" />
                <span>
                  {item.standard}
                  {!item.coversAreca && (
                    <span className="block text-xs font-normal text-muted">
                      Does not cover areca
                    </span>
                  )}
                </span>
              </Link>
            ))}
            <Link
              href="/materials#certifications"
              className="link"
            >
              Details <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
