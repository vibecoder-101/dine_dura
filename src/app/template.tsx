'use client';

import { motion } from 'framer-motion';
import { EASE_CURTAIN, EASE_SETTLE } from '@/components/MotionPrimitives';

/** Editorial page-turn transition on every Next.js App Router navigation */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative">
      {/* Crisp botanical top-sweep curtain that lifts away to unveil each new route */}
      <motion.div
        aria-hidden="true"
        initial={{ scaleY: 1, opacity: 1 }}
        animate={{ scaleY: 0, opacity: 0.96 }}
        transition={{ duration: 0.56, ease: EASE_CURTAIN }}
        style={{ transformOrigin: '50% 0%' }}
        className="fixed inset-0 z-[85] pointer-events-none bg-gradient-to-b from-[#103524] via-[#15402c] to-[#1a4a33]"
      />
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.56, delay: 0.1, ease: EASE_SETTLE }}
        className="will-change-[transform,opacity]"
      >
        {children}
      </motion.div>
    </div>
  );
}
