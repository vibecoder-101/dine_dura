'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { EASE_CURTAIN, EASE_SETTLE } from './MotionPrimitives';

/** Luminous pine-to-gold route transition progress bar for internal link clicks */
export function NavProgress() {
  const pathname = usePathname();
  const [pendingFrom, setPendingFrom] = useState<string | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loading = pendingFrom !== null && pendingFrom === pathname;

  useEffect(() => {
    const clearResetTimer = () => {
      if (resetTimerRef.current !== null) {
        clearTimeout(resetTimerRef.current);
        resetTimerRef.current = null;
      }
    };

    const onPopState = () => {
      clearResetTimer();
      setPendingFrom(null);
    };

    const onClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        e.button !== 0
      ) {
        return;
      }
      const anchor = (e.target as HTMLElement | null)?.closest('a[href]');
      if (!(anchor instanceof HTMLAnchorElement)) return;
      const raw = anchor.getAttribute('href') || '';
      if (
        !raw.startsWith('/') ||
        raw.startsWith('//') ||
        raw.startsWith('/#') ||
        raw.startsWith('#') ||
        anchor.hasAttribute('download') ||
        anchor.getAttribute('target') === '_blank'
      ) {
        return;
      }
      let targetUrl: URL;
      try {
        targetUrl = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (targetUrl.origin !== window.location.origin) return;
      if (targetUrl.pathname !== pathname) {
        setPendingFrom(pathname);
        clearResetTimer();
        // Safety reset if a navigation is aborted or redirects back to the same route
        resetTimerRef.current = setTimeout(() => {
          resetTimerRef.current = null;
          setPendingFrom(null);
        }, 6000);
      }
    };

    document.addEventListener('click', onClick, true);
    window.addEventListener('popstate', onPopState);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('popstate', onPopState);
      clearResetTimer();
    };
  }, [pathname]);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0.08, opacity: 1 }}
          animate={{ scaleX: 0.85, opacity: 1 }}
          exit={{
            scaleX: 1,
            opacity: 0,
            transition: { duration: 0.22, ease: EASE_SETTLE },
          }}
          transition={{ duration: 0.42, ease: EASE_CURTAIN }}
          style={{ transformOrigin: '0% 50%' }}
          className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#123626] via-[#5a8b4b] to-[#d9c372] shadow-[0_0_10px_rgba(90,139,75,0.45)] z-[95] pointer-events-none"
        />
      )}
    </AnimatePresence>
  );
}
