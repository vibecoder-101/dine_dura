'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Download, Printer, Users } from 'lucide-react';
import type { StickerBox } from '@/lib/sticker';
import './sticker.css';

export function StickerPrintClient({
  orderId,
  orderNumber,
  boxes,
}: {
  orderId: string;
  orderNumber: string;
  boxes: StickerBox[];
}) {
  const fileBase = `${orderNumber.replace(/[^a-zA-Z0-9_-]/g, '-')}-box-sticker`;

  useEffect(() => {
    const prev = document.title;
    // Ensures "Print -> Save as PDF" defaults to <OrderID>-box-sticker.pdf
    document.title = fileBase;
    return () => {
      document.title = prev;
    };
  }, [fileBase]);

  return (
    <div className="dd-sticker-page">
      <div className="dd-sticker-toolbar">
        <div className="dd-sticker-meta">
          <Link href="/admin" className="dd-sticker-back">
            <ArrowLeft size={15} /> Back to Admin
          </Link>
          <span>
            <strong>{orderNumber}</strong> · {boxes.length} box sticker
            {boxes.length === 1 ? '' : 's'}
          </span>
        </div>
        <div className="dd-sticker-actions">
          <a
            href={`/api/admin/orders/${encodeURIComponent(orderId)}/sticker?download=1`}
            download={`${fileBase}.html`}
            className="dd-sticker-btn"
          >
            <Download size={15} /> Download ({fileBase}.html)
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="dd-sticker-btn dd-sticker-btn-primary"
          >
            <Printer size={15} /> Print / Save PDF
          </button>
        </div>
      </div>

      <div className="dd-sticker-grid">
        {boxes.map((box) => (
          <section
            key={`${box.orderNumber}-box-${box.boxIndex}`}
            className="dd-sticker-card"
            aria-label={`Box ${box.boxIndex} of ${box.totalBoxes} sticker for ${box.orderNumber}`}
          >
            <header className="dd-sticker-hdr">
              <div className="dd-sticker-brand">DINE DURA · BOX STICKER</div>
              <h1>{box.title}</h1>
              <div className="dd-sticker-sub">{box.subtitle}</div>
            </header>

            <div className="dd-sticker-size-band">
              <Users size={18} strokeWidth={2.3} aria-hidden="true" />
              <span>{box.packSizeLabel}</span>
            </div>

            <div className="dd-sticker-rows">
              {box.rows.map((row, idx) => (
                <div
                  key={`${row.sku}-${idx}`}
                  className={`dd-sticker-row ${row.isLiner ? 'dd-sticker-row-liner' : ''}`}
                >
                  <span className="dd-sticker-chk" aria-hidden="true" />
                  <span className="dd-sticker-thumb">
                    <Image
                      src={row.image}
                      alt=""
                      fill
                      unoptimized
                      sizes="56px"
                    />
                  </span>
                  <span className="dd-sticker-item-label">{row.label}</span>
                  <span className="dd-sticker-qty">× {row.qty}</span>
                </div>
              ))}
            </div>

            <footer className="dd-sticker-ftr">
              <div className="dd-sticker-ftr-top">
                <span>Order: {box.orderNumber}</span>
                <span>
                  Box {box.boxIndex} of {box.totalBoxes}
                </span>
              </div>
              <div className="dd-sticker-ftr-meta">
                <span>
                  {box.customerName} · {box.customerPhone}
                </span>
                <span>
                  {box.cityPincode} · {box.createdDate}
                </span>
              </div>
            </footer>
          </section>
        ))}
      </div>
    </div>
  );
}
