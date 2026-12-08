import { useEffect, useRef } from 'react';

/**
 * Zero-dependency architectural scroll-progress indicator.
 * Uses passive scroll + rAF + direct GPU scaleX transform (zero React re-renders).
 */
export function ArchitecturalBackdrop() {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = barRef.current;
      if (!el) return;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      el.style.transform = `scaleX(${progress})`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      style={{ transform: 'scaleX(0)', transformOrigin: '0% 50%' }}
      className="fixed top-0 inset-x-0 z-50 h-[2px] bg-gradient-to-r from-[#8E6E42] via-[#C9A96E] to-[#E6CFA3] pointer-events-none will-change-transform"
    />
  );
}
