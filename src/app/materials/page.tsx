import { Explore3D } from '@/components/Explore3D';
import React from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Leaf,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { readDb } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default function MaterialsPage() {
  const db = readDb();

  return (
    <div className="bg-[#faf9f3] min-h-screen pb-20">
      {/* Hero */}
      <section className="w-full bg-[#0E1812] text-[#FBF9F5] catalogBanner py-16 border-b border-white/10">
        <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 text-[#E0ECB7] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em]">
            <ShieldCheck className="w-3.5 h-3.5" /> Our materials
          </span>
          <h1 className="font-display text-4xl sm:text-5xl mt-3 max-w-3xl leading-tight">
            From plant to plate
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#CFD9CA] max-w-2xl leading-relaxed">
            Explore the fibres, leaves and paper behind each piece. Check the material and lining of each item before choosing how to dispose of it.
          </p><div className="mt-5"><Explore3D/></div>
        </div>
      </section>

      {/* Material Deep-Dive Cards */}
      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 py-12 space-y-8">
        {db.materials.map((mat) => (
          <section
            key={mat.id}
            id={mat.slug}
            className="scroll-mt-24 rounded-lg bg-white border border-[#E6DFD2] overflow-hidden shadow-none grid grid-cols-1 lg:grid-cols-12"
          >
            <div className="lg:col-span-4 bg-[#FAF6EE] p-5 flex flex-col gap-3">
              <div className="aspect-[4/3] rounded-lg overflow-hidden bg-white border border-[#ECE6DA]">
                <img
                  src={mat.image}
                  alt={mat.name}
                  className="w-full h-full object-cover"
                />
              </div>
              {mat.realImage && mat.realImage !== mat.image && (
                <div className="flex items-center gap-3 bg-white rounded-md p-2 border border-[#ECE6DA]">
                  <img src={mat.realImage} alt={`${mat.name} real photo`} className="w-12 h-12 rounded-lg object-cover" />
                  <div className="text-[11px] text-[#5A6358]">
                    <div className="font-semibold text-[#173A24]">Product photo</div>
                    Product reference
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#24532E]">
                    <Leaf className="w-4 h-4" /> Material Family
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold ${
                      mat.verificationStatus === 'verified'
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-amber-100 text-amber-900 border border-amber-200'
                    }`}
                  >
                    {mat.verificationStatus === 'verified' ? (
                      <>
                        <ShieldCheck className="w-3.5 h-3.5" /> Composition Verified
                      </>
                    ) : (
                      <>
                        <Clock className="w-3.5 h-3.5" /> Provisional / Lab Review Pending
                      </>
                    )}
                  </span>
                </div>

                <h2 className="font-display text-3xl text-[#173A24] mt-2">{mat.name}</h2>
                <p className="text-sm font-medium text-[#70401F] mt-1">{mat.tagline}</p>
                <p className="text-sm text-[#3B443A] mt-3 leading-relaxed">{mat.description}</p>
                <p className="text-xs text-[#5A6358] mt-2 leading-relaxed">{mat.sourceStory}</p>
                <div className="mt-3"><Explore3D family={mat.slug}/></div>

                {mat.safetyNotice && (
                  <div className="mt-4 rounded-lg bg-amber-50 border border-amber-300 p-4 flex items-start gap-3">
                    <ShieldAlert className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-950 leading-relaxed">{mat.safetyNotice}</p>
                  </div>
                )}

                <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-lg bg-[#EAF1E7]/70 border border-[#D4E0CF] p-4">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#173A24] flex items-center gap-1.5 mb-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#24532E]" /> Material details
                    </div>
                    <ul className="space-y-1.5 text-xs text-[#233223]">
                      {mat.approvedClaims.map((c, i) => (
                        <li key={i}>• {c}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-lg bg-[#FAF7F1] border border-[#E5DED0] p-4">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#70401F] flex items-center gap-1.5 mb-2">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-700" /> Awaiting confirmation
                    </div>
                    <ul className="space-y-1.5 text-xs text-[#5A4D3E]">
                      {mat.pendingClaims.map((c, i) => (
                        <li key={i}>• {c}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#ECE6DA] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#4C554B]">
                <div>
                  <span className="font-bold text-[#173A24]">Use Guidance: </span>
                  {mat.useGuidance}
                </div>
                <div>
                  <span className="font-bold text-[#173A24]">After Use: </span>
                  {mat.disposalGuidance}
                </div>
              </div>
            </div>
          </section>
        ))}

        {/* Compliance Document Register */}
        <section className="rounded-lg bg-white border border-[#E6DFD2] p-6 sm:p-8 shadow-none">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl text-[#173A24] flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#24532E]" /> Sample compliance records
              </h2>
              <p className="text-xs text-[#5A6358] mt-1">
                Illustrative catalogue data pending supplier confirmation.
              </p>
            </div>
            <Link
              href="/packs"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#173A24] text-white px-5 py-2 text-xs font-semibold"
            >
              Browse Packages <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5DED0] text-[#5A6358] uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 pr-4">SKU</th>
                  <th className="py-2.5 pr-4">Document</th>
                  <th className="py-2.5 pr-4">Issuer</th>
                  <th className="py-2.5 pr-4">Report No.</th>
                  <th className="py-2.5 pr-4">Valid Until</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1ECE2]">
                {db.complianceDocs.map((doc) => (
                  <tr key={doc.id}>
                    <td className="py-3 pr-4 font-mono font-semibold text-[#173A24]">{doc.sku}</td>
                    <td className="py-3 pr-4 font-medium text-[#1F271E]">{doc.title}</td>
                    <td className="py-3 pr-4 text-[#5A6358]">{doc.issuer}</td>
                    <td className="py-3 pr-4 font-mono text-[#5A6358]">{doc.reportNo}</td>
                    <td className="py-3 pr-4 text-[#5A6358]">{doc.validUntil}</td>
                    <td className="py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          doc.status === 'verified'
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {doc.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
