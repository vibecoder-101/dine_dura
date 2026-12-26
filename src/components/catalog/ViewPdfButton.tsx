'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, ExternalLink, Eye, X } from 'lucide-react';

export function ViewPdfButton({
  href,
  title,
}: {
  href: string;
  title: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const viewerUrl = `${href}#view=FitH`;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn btn-outline"
      >
        View PDF <Eye size={17} aria-hidden="true" />
      </button>

      {open &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[120] flex flex-col bg-[#0d1f16]/80 backdrop-blur-sm p-2 sm:p-5 print:hidden"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="mx-auto flex h-full w-full max-w-[1280px] flex-col overflow-hidden rounded-xl border border-[#d6d5c5] bg-[#fbf9f1] shadow-2xl"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d6d5c5] px-4 py-2.5 sm:px-5">
                <strong className="text-sm font-semibold text-[#123f30] sm:text-base">
                  {title}
                </strong>
                <div className="flex items-center gap-2">
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-sm"
                  >
                    <ExternalLink size={15} aria-hidden="true" />
                    <span className="hidden sm:inline">Open tab</span>
                  </a>
                  <a href={href} download className="btn btn-primary btn-sm">
                    <Download size={15} aria-hidden="true" />
                    <span className="hidden sm:inline">Download</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close PDF viewer"
                    className="icon-btn border border-[#d6d5c5] bg-white"
                  >
                    <X size={18} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="relative flex-1 bg-[#e8e4d8]">
                <object
                  data={viewerUrl}
                  type="application/pdf"
                  className="h-full w-full"
                  aria-label={title}
                >
                  <iframe
                    src={viewerUrl}
                    title={title}
                    className="h-full w-full border-0"
                  >
                    <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center text-[#123f30]">
                      <p className="max-w-sm text-sm text-[#394d42]">
                        Your browser could not display the PDF inline. Open or
                        download it below.
                      </p>
                      <div className="flex flex-wrap justify-center gap-3">
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-primary"
                        >
                          Open PDF <ExternalLink size={16} aria-hidden="true" />
                        </a>
                        <a href={href} download className="btn btn-outline">
                          Download PDF <Download size={16} aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </iframe>
                </object>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
