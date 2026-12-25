'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Grid2X2, Maximize2, X } from 'lucide-react';
import { occasionPhotos, type OccasionPhoto } from '@/lib/occasionPhotos';
import { shopName } from '@/lib/catalogNames';
import { studioPiece } from '@/lib/studio';
import type { ComputedPackageItem } from '@/lib/types';
import s from './PackGallery.module.css';

export default function PackGallery({ name, poster, packaging, view, variant }: {
  name: string;
  poster: string;
  packaging?: string;
  view?: string;
  variant: { servesCount: number; breakdown: ComputedPackageItem[] };
}) {
  const photos: OccasionPhoto[] = [
    ...occasionPhotos(view),
    { src: poster, caption: 'Full set', alt: name + ' tableware set' },
  ];
  if (packaging) photos.push({ src: packaging, caption: 'Box', alt: name + ' packaging' });
  const count = photos.length + 1;
  const [index, setIndex] = useState(0);
  const photo = photos[index];
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const move = (delta: number) => setIndex((i) => (i + delta + count) % count);

  return (
    <section
      aria-label={name + ' gallery'}
      aria-roledescription="carousel"
      className={s.gallery}
      onKeyDown={(event) => {
        if (dialog.current?.open) return;
        if (event.key === 'ArrowLeft') move(-1);
        if (event.key === 'ArrowRight') move(1);
      }}
    >
      <div className={s.controls}>
        <button aria-label="Previous photo" onClick={() => move(-1)}><ChevronLeft /></button>
        <span aria-live="polite">{photo?.caption ?? 'Pack contents'} &nbsp; {index + 1} / {count}</span>
        <button aria-label="Next photo" onClick={() => move(1)}><ChevronRight /></button>
      </div>
      <div
        className={s.stage}
        onTouchStart={({ touches }) => {
          touch.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
        }}
        onTouchCancel={() => { touch.current = null; }}
        onTouchEnd={({ changedTouches }) => {
          if (!touch.current) return;
          const dx = changedTouches[0].clientX - touch.current.x;
          const dy = changedTouches[0].clientY - touch.current.y;
          touch.current = null;
          if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) move(dx < 0 ? 1 : -1);
        }}
      >
        {photo ? (
          <button
            className={s.enlarge}
            aria-label={'Enlarge ' + photo.caption}
            onClick={() => dialog.current?.showModal()}
          >
            <Image
              key={photo.src}
              src={photo.src}
              alt={photo.alt}
              unoptimized
              priority
              fill
              draggable={false}
              className={photo.src === poster ? s.poster : s.scene}
            />
            <Maximize2 size={18} />
          </button>
        ) : (
          <div className={s.inventory}>
            <h3>One pack for {variant.servesCount} {variant.servesCount === 1 ? 'guest' : 'guests'}</h3>
            <ul>
              {variant.breakdown.map((item) => {
                const image = studioPiece(item.sku);
                return (
                  <li key={item.sku}>
                    {image && <Image src={image} width={120} height={90} unoptimized alt="" />}
                    <span>{shopName(item.name)}</span>
                    <b>&times; {item.quantityPerPack}</b>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
      <div className={s.thumbs}>
        {photos.map((item, i) => (
          <button key={item.src} aria-label={item.caption} aria-pressed={index === i} onClick={() => setIndex(i)}>
            <Image src={item.src} width={120} height={90} alt="" className={item.src === poster ? s.poster : s.scene} />
          </button>
        ))}
        <button aria-pressed={!photo} onClick={() => setIndex(photos.length)}>
          <Grid2X2 size={18} /> Items
        </button>
      </div>
      <p className="studioCaption">
        {photo ? 'Food and decorations are not included. Select Items for exact quantities.' : 'Quantities shown for one pack, before extras.'}
      </p>
      <dialog ref={dialog} className={s.dialog} aria-label={photo?.caption || 'Pack photo'}>
        <button aria-label="Close photo" onClick={() => dialog.current?.close()}><X /></button>
        {photo && <Image src={photo.src} width={1600} height={1000} unoptimized alt={photo.alt} />}
      </dialog>
    </section>
  );
}
