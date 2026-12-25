'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Marks its box data-play="wait" until it scrolls into view, then "run".
 * Without JavaScript, in print, or with reduced motion, nothing is ever hidden.
 */
export function PlayOnView({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = ref.current!;
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      box.getBoundingClientRect().top < window.innerHeight * 0.6
    )
      return;
    box.dataset.play = 'wait';
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        box.dataset.play = 'run';
        watch.disconnect();
      },
      { threshold: 0.2 },
    );
    watch.observe(box);
    return () => {
      watch.disconnect();
      delete box.dataset.play;
    };
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
