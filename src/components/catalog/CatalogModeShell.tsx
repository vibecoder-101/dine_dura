'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FileText, Globe } from 'lucide-react';
import { CatalogPdfViewer, type PdfPageEntry } from './CatalogPdfViewer';
import s from './CatalogModeShell.module.css';

export function CatalogModeShell({
  bleached,
  editionLabel,
  pdfUrl,
  pdfPages,
  children,
}: {
  bleached: boolean;
  editionLabel: string;
  pdfUrl: string;
  pdfPages: PdfPageEntry[];
  children: React.ReactNode;
}) {
  const [mode, setMode] = useState<'pdf' | 'web'>('pdf');

  return (
    <div className={s.shell}>
      <div className={s.bar}>
        <nav aria-label="Catalog editions" className={s.editions}>
          <Link href="/catalog" aria-current={!bleached ? 'page' : undefined}>
            Full catalog
          </Link>
          <Link
            href="/catalog?edition=bleached"
            aria-current={bleached ? 'page' : undefined}
          >
            Bleached edition
          </Link>
        </nav>

        <div className={s.modes} role="group" aria-label="Catalog view mode">
          <button
            type="button"
            aria-pressed={mode === 'pdf'}
            onClick={() => setMode('pdf')}
          >
            <FileText size={15} aria-hidden="true" />
            <span>PDF catalog</span>
          </button>
          <button
            type="button"
            aria-pressed={mode === 'web'}
            onClick={() => setMode('web')}
          >
            <Globe size={15} aria-hidden="true" />
            <span>Interactive web</span>
          </button>
        </div>
      </div>

      {mode === 'pdf' && (
        <div className={s.pdfPane}>
          <CatalogPdfViewer
            key={pdfUrl}
            pages={pdfPages}
            pdfUrl={pdfUrl}
            editionLabel={editionLabel}
          />
        </div>
      )}

      {/* Always mounted for print/SEO export; hidden on screen when PDF reader is active */}
      <div className={mode === 'pdf' ? s.webHidden : s.webVisible}>{children}</div>
    </div>
  );
}
