'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Pause, Play, ChevronLeft, ChevronRight, Grid2X2, Maximize2, X } from 'lucide-react';
import { occasionPhotos, type OccasionPhoto } from '@/lib/occasionPhotos';
import { shopName } from '@/lib/catalogNames';
import { studioPiece } from '@/lib/studio';
import type { ComputedPackageItem } from '@/lib/types';
import s from './PackGallery.module.css';

const motionQuery = '(prefers-reduced-motion: reduce)';
function subscribeMotion(onChange: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

export default function PackGallery({ name, poster, packaging, view, variant }: {
  name: string;
  poster: string;
  packaging?: string;
  view?: string;
  variant: { servesCount: number; breakdown: ComputedPackageItem[] };
}) {
  const artwork = view ? '/images/occasion-posters/' + view + '.webp' : undefined;
  const photos: OccasionPhoto[] = [
    ...(artwork ? [{ src: artwork, caption: 'Pack overview', alt: name + ' occasion poster' }] : []),
    ...occasionPhotos(view),
    { src: poster, caption: 'Full set', alt: name + ' tableware set' },
  ];
  if (packaging) photos.push({ src: packaging, caption: 'Box', alt: name + ' packaging' });
  const count = photos.length + 1;
  const [index, setIndex] = useState(0);
  const photo = photos[index];
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(motionQuery).matches,
    () => false,
  );
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const rotating = playing && !reducedMotion && photos.length > 1;

  useEffect(() => {
    if (!rotating || hovered) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % photos.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [rotating, hovered, photos.length]);

  function select(next: number) {
    setPlaying(false);
    setIndex(next);
  }

  const move = (delta: number) => select((index + delta + count) % count);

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
        <span aria-live={rotating ? "off" : "polite"}>{photo?.caption ?? 'Pack contents'} &nbsp; {index + 1} / {count}</span>
        {!reducedMotion && photos.length > 1 && (
          <button
            aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
            onClick={() => {
              if (!photo) setIndex(0);
              setPlaying(!playing);
            }}
          >
            {playing ? <Pause /> : <Play />}
          </button>
        )}
        <button aria-label="Next photo" onClick={() => move(1)}><ChevronRight /></button>
      </div>
      <div
        className={s.stage}
        onPointerEnter={(event) => setHovered(event.pointerType === 'mouse')}
        onPointerLeave={() => setHovered(false)}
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
            onClick={() => { setPlaying(false); dialog.current?.showModal(); }}
          >
            {photos.map((item, i) => (
              <Image
                key={item.src}
                src={item.src}
                alt={index === i ? item.alt : ''}
                aria-hidden={index !== i}
                unoptimized
                priority={i === 0}
                fill
                draggable={false}
                className={s.fullPhoto}
              />
            ))}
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
          <button key={item.src} aria-label={item.caption} aria-pressed={index === i} onClick={() => select(i)}>
            <Image src={item.src} width={120} height={90} alt="" className={item.src === artwork || item.src === poster ? s.poster : s.scene} />
          </button>
        ))}
        <button aria-pressed={!photo} onClick={() => select(photos.length)}>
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
