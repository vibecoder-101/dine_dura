'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE_CURTAIN } from './MotionPrimitives';

/** Luminous pine-to-gold route transition progress bar for internal link clicks */
export function NavProgress() {
  const pathname = usePathname();
  const [pendingFrom, setPendingFrom] = useState<string | null>(null);
  const loading = pendingFrom !== null && pendingFrom === pathname;

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const anchor = (e.target as HTMLElement | null)?.closest('a[href]');
      if (!anchor) return;
      const raw = anchor.getAttribute('href') || '';
      if (
        !raw.startsWith('/') ||
        raw.startsWith('/#') ||
        raw.startsWith('#') ||
        anchor.getAttribute('target') === '_blank'
      ) {
        return;
      }
      const targetPath = raw.split('?')[0].split('#')[0];
      if (targetPath !== pathname) {
        setPendingFrom(pathname);
      }
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [pathname]);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: 0.82, opacity: 1 }}
          exit={{ scaleX: 1, opacity: 0 }}
          transition={{ duration: 0.48, ease: EASE_CURTAIN }}
          style={{ transformOrigin: '0% 50%' }}
          className="fixed top-0 left-0 right-0 h-[3.5px] bg-gradient-to-r from-[#123626] via-[#5a8b4b] to-[#d9c372] shadow-[0_0_12px_rgba(90,139,75,0.6)] z-[95] pointer-events-none"
        />
      )}
    </AnimatePresence>
  );
}
