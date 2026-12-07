import { useRef, type ReactNode } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';

export const APPLE_LUXURY_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface GlassScrollStageProps {
  children: ReactNode;
  className?: string;
  tone?: 'dark' | 'light';
  /** Enable continuous diagonal specular light sweep driven by scroll progress */
  sheen?: boolean;
  /** Subtle Apple-style depth scale on scroll entry/exit */
  depthScale?: boolean;
}

/**
 * Apple-Level Scroll-Driven Luxury Glass Stage.
 * Couples continuous scroll progress (`useScroll` + `useSpring`) to compositor-only
 * scale, vertical elevation, and a diagonal optical glass light reflection sweep.
 */
export function GlassScrollStage({
  children,
  className = '',
  tone = 'dark',
  sheen = true,
  depthScale = true,
}: GlassScrollStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 26,
    mass: 0.45,
  });

  const scale = useTransform(smooth, [0, 0.25, 0.8, 1], depthScale ? [0.985, 1, 1, 0.992] : [1, 1, 1, 1]);
  const y = useTransform(smooth, [0, 0.25, 0.82, 1], [16, 0, 0, -8]);
  const opacity = useTransform(smooth, [0, 0.14, 0.92, 1], [0.86, 1, 1, 0.96]);
  const sheenX = useTransform(smooth, [0.05, 0.92], ['-115%', '165%']);
  const sheenOpacity = useTransform(smooth, [0.05, 0.35, 0.65, 0.92], [0, 0.9, 0.75, 0]);

  return (
    <motion.div
      ref={stageRef}
      style={{ scale, y, opacity }}
      className={`relative will-change-transform ${className}`}
    >
      {children}

      {sheen && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[inherit]"
        >
          <motion.div
            style={{ x: sheenX, opacity: sheenOpacity }}
            className={`h-full w-[42%] -skew-x-[22deg] will-change-transform ${
              tone === 'dark'
                ? 'bg-gradient-to-r from-transparent via-[#F6E3BC]/16 to-transparent'
                : 'bg-gradient-to-r from-transparent via-white/38 to-transparent'
            }`}
          />
        </div>
      )}
    </motion.div>
  );
}

interface GlassScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

/**
 * Fluid Apple-style viewport entrance for glass cards, dossiers, and stat tiles.
 * Animates strictly GPU-composited properties (`transform`, `opacity`, subtle `filter`).
 */
export function GlassScrollReveal({
  children,
  className = '',
  delay = 0,
  yOffset = 22,
}: GlassScrollRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0.18, y: yOffset, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.02 }}
      transition={{
        duration: 0.58,
        delay: Math.min(delay, 0.24),
        ease: APPLE_LUXURY_EASE,
      }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

interface ParallaxGlassMediaProps {
  children: ReactNode;
  className?: string;
  /** Vertical parallax excursion percentage (e.g. 8 => -6% to +6%) */
  intensity?: number;
}

/**
 * Scroll-linked optical zoom and vertical parallax for Mohak Garden City architectural renders.
 */
export function ParallaxGlassMedia({
  children,
  className = '',
  intensity = 7,
}: ParallaxGlassMediaProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 28,
    mass: 0.5,
  });

  const y = useTransform(smooth, [0, 1], [`-${intensity}%`, `${intensity}%`]);
  const scale = useTransform(smooth, [0, 0.5, 1], [1.1, 1.04, 1.1]);

  const hasExplicitPosition = /\b(absolute|fixed|sticky)\b/.test(className);

  return (
    <div ref={ref} className={`${hasExplicitPosition ? '' : 'relative'} overflow-hidden ${className}`}>
      <motion.div
        style={{ y, scale }}
        className="h-full w-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
