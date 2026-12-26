'use client';

import React, { useRef } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

/** Unified botanical editorial motion tokens */
export const EASE_SETTLE = [0.22, 1, 0.36, 1] as const;
export const EASE_CURTAIN = [0.76, 0, 0.24, 1] as const;
export const EASE_EDITORIAL = EASE_SETTLE;
export const DURATIONS = {
  micro: 0.18,
  ui: 0.28,
  enter: 0.4,
  reveal: 0.62,
  curtain: 0.78,
} as const;
export const SPRING_SNAPPY = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 32,
  mass: 0.7,
};
export const SPRING_RAIL = {
  stiffness: 150,
  damping: 30,
  mass: 0.45,
} as const;

/** 2px pine-to-sage reading progress hairline pinned to top viewport edge */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="fixed top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-[#163c2a] via-[#4a7c45] to-[#b59352] z-[80] pointer-events-none"
    />
  );
}

/** Calm vertical fade-and-settle reveal (never traps elements at opacity 0) */
export function Reveal({
  children,
  delay = 0,
  y = 24,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: DURATIONS.reveal, delay, ease: EASE_SETTLE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Editorial masked line reveal rising gently from behind an invisible baseline */
export function MaskedHeadline({
  children,
  delay = 0,
  className = '',
  as = 'div',
  immediate = false,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: 'div' | 'h1' | 'h2' | 'blockquote';
  immediate?: boolean;
}) {
  const animProps = immediate
    ? { animate: { y: 0, opacity: 1 } }
    : {
        whileInView: { y: 0, opacity: 1 },
        viewport: { once: true, amount: 'some' as const },
      };

  const inner = (
    <motion.div
      initial={{ y: 32, opacity: 0 }}
      {...animProps}
      transition={{ duration: DURATIONS.reveal, delay, ease: EASE_SETTLE }}
    >
      {as === 'h1' ? (
        <h1>{children}</h1>
      ) : as === 'h2' ? (
        <h2>{children}</h2>
      ) : as === 'blockquote' ? (
        <blockquote>{children}</blockquote>
      ) : (
        children
      )}
    </motion.div>
  );

  return <div className={`overflow-hidden ${className}`}>{inner}</div>;
}

/** Editorial clip-path curtain reveal with subtle zoom-out settle */
export function MediaCurtain({
  children,
  delay = 0,
  className = '',
  immediate = false,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  immediate?: boolean;
}) {
  return (
    <motion.div
      initial={{ clipPath: 'inset(0 0 100% 0)', scale: 1.04 }}
      {...(immediate
        ? { animate: { clipPath: 'inset(0 0 0% 0)', scale: 1 } }
        : {
            whileInView: { clipPath: 'inset(0 0 0% 0)', scale: 1 },
            viewport: { once: true, amount: 'some' as const },
          })}
      transition={{ duration: DURATIONS.curtain, delay, ease: EASE_CURTAIN }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Thin architectural hairline rule that draws smoothly from left to right */
export function HairlineDraw({
  delay = 0,
  className = '',
}: {
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: DURATIONS.curtain, delay, ease: EASE_CURTAIN }}
      style={{ transformOrigin: '0% 50%' }}
      className={className}
    />
  );
}

/** Cascading scroll reveal container for grids and lists */
export function StaggerGroup({
  children,
  className = '',
  stagger = 0.06,
  delayChildren = 0.04,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delayChildren?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 'some' });
  // `animate`, not `whileInView`: cards added later by a filter also read it.
  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={seen ? 'visible' : 'hidden'}
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: stagger, delayChildren },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.52, ease: EASE_SETTLE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Scroll-linked parallax frame for full-bleed editorial media */
export function ParallaxFrame({
  children,
  offset = 32,
  className = '',
}: {
  children: React.ReactNode;
  offset?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div
        style={reduced ? undefined : { y }}
        className="w-full h-[116%] -mt-[8%] relative"
      >
        {children}
      </motion.div>
    </div>
  );
}

/** Tactile vertical tick roll for live quantities & prices */
export function KineticCounter({
  value,
  className = '',
}: {
  value: string | number;
  className?: string;
}) {
  return (
    <span className={`inline-flex overflow-hidden tabular-nums ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={String(value)}
          initial={{ y: '75%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-75%', opacity: 0 }}
          transition={{ duration: 0.24, ease: EASE_SETTLE }}
          className="inline-block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function InfiniteMarquee({ items }: { items: string[] }) {
  const loop = [...items, ...items, ...items, ...items];
  return (
    <div className="w-full overflow-hidden border-y border-pine bg-forest py-4 select-none">
      <div className="animate-dd-marquee flex items-center gap-12 text-cream">
        {loop.map((text, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-12 text-xs font-medium tracking-[0.2em] uppercase whitespace-nowrap"
          >
            <span>{text}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-lime" />
          </span>
        ))}
      </div>
    </div>
  );
}

/** Subtle continuous scroll-linked scale & vertical settle for major editorial bands */
export function ScrollDepthBand({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 0.35, 1], [32, 0, -16]);
  const scale = useTransform(scrollYProgress, [0, 0.35, 1], [0.98, 1, 0.995]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={reduced ? undefined : { y, scale }}>
        {children}
      </motion.div>
    </div>
  );
}
