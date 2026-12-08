import { useEffect, useRef, useState, type ReactNode } from 'react';

export const APPLE_LUXURY_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

// Single shared IntersectionObserver across the whole page (zero per-element observer overhead)
type RevealCallback = () => void;
const revealCallbacks = new WeakMap<Element, RevealCallback>();
let sharedObserver: IntersectionObserver | null = null;

function getSharedRevealObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
    return null;
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const cb = revealCallbacks.get(entry.target);
            if (cb) {
              cb();
              revealCallbacks.delete(entry.target);
            }
            sharedObserver?.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '80px 0px -24px 0px', threshold: 0.02 }
    );
  }
  return sharedObserver;
}

export function useRevealOnce<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = getSharedRevealObserver();
    if (!obs) {
      setVisible(true);
      return;
    }
    revealCallbacks.set(el, () => setVisible(true));
    obs.observe(el);
    return () => {
      revealCallbacks.delete(el);
      obs.unobserve(el);
    };
  }, []);

  return { ref, visible };
}

interface GlassScrollStageProps {
  children: ReactNode;
  className?: string;
  tone?: 'dark' | 'light';
  /** Subtle diagonal optical sheen when entering view */
  sheen?: boolean;
  /** Subtle Apple-style depth scale on entry */
  depthScale?: boolean;
}

/**
 * High-Performance Luxury Glass Stage.
 * Uses pure GPU-composited CSS transitions + a single shared IntersectionObserver
 * (zero per-frame JS scroll polling).
 */
export function GlassScrollStage({
  children,
  className = '',
  tone = 'dark',
  sheen = true,
  depthScale = true,
}: GlassScrollStageProps) {
  const { ref, visible } = useRevealOnce<HTMLDivElement>();

  return (
    <div
      ref={ref}
      className={`relative reveal-stage ${depthScale ? 'reveal-stage-scale' : ''} ${
        visible ? 'reveal-visible' : ''
      } ${className}`}
    >
      {children}

      {sheen && visible && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[inherit]"
        >
          <div
            className={`h-full w-[40%] -skew-x-[22deg] glass-stage-sheen-once ${
              tone === 'dark'
                ? 'bg-gradient-to-r from-transparent via-[#F6E3BC]/14 to-transparent'
                : 'bg-gradient-to-r from-transparent via-white/34 to-transparent'
            }`}
          />
        </div>
      )}
    </div>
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
 * Zero Framer Motion runtime overhead — pure compositor transform & opacity.
 */
export function GlassScrollReveal({
  children,
  className = '',
  delay = 0,
}: GlassScrollRevealProps) {
  const { ref, visible } = useRevealOnce<HTMLDivElement>();

  return (
    <div
      ref={ref}
      style={delay > 0 ? { transitionDelay: `${Math.min(Math.round(delay * 1000), 220)}ms` } : undefined}
      className={`reveal-card ${visible ? 'reveal-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

interface ParallaxGlassMediaProps {
  children: ReactNode;
  className?: string;
  intensity?: number;
}

/**
 * Lightweight architectural media container (zero scroll-frame JS layout thrashing).
 */
export function ParallaxGlassMedia({
  children,
  className = '',
}: ParallaxGlassMediaProps) {
  const hasExplicitPosition = /\b(absolute|fixed|sticky)\b/.test(className);

  return (
    <div className={`${hasExplicitPosition ? '' : 'relative'} overflow-hidden ${className}`}>
      <div className="h-full w-full transition-transform duration-700 ease-out">{children}</div>
    </div>
  );
}
