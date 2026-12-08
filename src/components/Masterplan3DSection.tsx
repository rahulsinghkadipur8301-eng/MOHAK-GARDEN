import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ArrowRight, Compass, FileText, Layers, Loader2, Maximize2, ZoomIn } from 'lucide-react';
import { ASSET_IMAGES } from '../data/propertyData';
import { RoyalSectionHeader } from './RoyalSectionHeader';
import { GlassScrollReveal, GlassScrollStage } from './LuxuryGlassScroll';

// Lazy-load the entire Three.js + WebGL masterplan chunk only when scrolled near viewport
const TownshipCanvas = lazy(() =>
  import('../three/TownshipCanvas').then((m) => ({ default: m.TownshipCanvas }))
);

interface Masterplan3DSectionProps {
  onBookTower: (towerContext: string) => void;
  onOpenFloorPlanPdf: () => void;
}

const INTERACTION_CUES = [
  {
    icon: Compass,
    title: '360° Real-Time Orbit',
    detail: 'Drag smoothly around all seven 22-storey residential towers and central podium oasis.',
  },
  {
    icon: ZoomIn,
    title: 'Zoom Inside 1, 2 & 3 BHK',
    detail: 'Zoom deeply into a tower elevation to transition straight into 3D floor cutaways.',
  },
  {
    icon: Layers,
    title: '16-Acre Township Context',
    detail: 'Inspect clubhouse water court, botanical promenade, and Virar East arrival boulevard.',
  },
];

function Masterplan3DPlaceholder({ onActivate }: { onActivate: () => void }) {
  return (
    <div
      className="relative w-full h-[465px] sm:h-[620px] lg:h-[680px] overflow-hidden rounded-2xl border border-[#CFC2AE]/40 bg-[#050D22] flex flex-col items-center justify-center text-center p-6"
      data-testid="township-3d-placeholder"
    >
      <img
        src={ASSET_IMAGES.heroOasis}
        alt="Mohak Garden City 7-Tower 3D Masterplan preview"
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover opacity-35"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#050D22]/92 via-[#050D22]/60 to-[#050D22]/75"
      />
      <div className="relative z-10 flex flex-col items-center max-w-md">
        <Loader2 className="w-7 h-7 text-[#E6CFA3] animate-spin mb-3" />
        <p className="font-display text-2xl sm:text-3xl font-medium text-[#FDFBF7]">
          Preparing Real-Time 3D Masterplan
        </p>
        <p className="mt-1.5 font-sans text-xs sm:text-sm text-[#D5CBC0]">
          Seven 22-storey towers &amp; interactive 1, 2 &amp; 3 BHK cutaways.
        </p>
        <button
          type="button"
          onClick={onActivate}
          className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#E6CFA3]/50 bg-[#14110E]/80 px-4 py-2 font-sans text-xs font-semibold text-[#F6DFB0] hover:bg-[#E6CFA3] hover:text-[#14110E] transition-colors"
        >
          <Compass className="w-3.5 h-3.5" />
          Launch Interactive 3D
        </button>
      </div>
    </div>
  );
}

export function Masterplan3DSection({
  onBookTower,
  onOpenFloorPlanPdf,
}: Masterplan3DSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [shouldMount3D, setShouldMount3D] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || shouldMount3D) return;
    if (typeof IntersectionObserver === 'undefined') {
      setShouldMount3D(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldMount3D(true);
          observer.disconnect();
        }
      },
      { rootMargin: '420px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldMount3D]);

  return (
    <section
      id="masterplan-3d"
      ref={sectionRef}
      data-testid="masterplan-3d-section"
      className="relative scroll-mt-24 border-t border-white/10 bg-[#0D0C0A] text-[#FDFBF7] py-12 sm:py-28 overflow-hidden"
    >
      {/* Subtle architectural ambient gradient behind the 3D stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(201,169,110,0.10)_0%,rgba(13,12,10,0)_58%)]"
      />

      <div className="relative mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <RoyalSectionHeader
          theme="dark"
          eyebrow="Interactive 3D Masterplan"
          title="Seven iconic 22-storey towers in real-time 3D."
          subtitle="Orbit the approx. 16-acre Mohak Garden City township, inspect the illuminated central garden and clubhouse podium, and zoom in closely to step inside 1, 2 & 3 BHK floor layouts."
        >
          <button
            type="button"
            onClick={onOpenFloorPlanPdf}
            className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[40px] sm:min-h-[44px] rounded-full glass-dark-subtle px-4 sm:px-5 py-2 font-sans text-xs sm:text-sm font-medium text-[#F2E6D0] hover:bg-white/15 transition-colors whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#E6CFA3]" />
            E-Block PDF
          </button>

          <button
            type="button"
            onClick={() => onBookTower('3D Masterplan · Priority Tower Consultation')}
            className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[40px] sm:min-h-[44px] rounded-full bg-[#FDFBF7] px-4 sm:px-5 py-2 font-sans text-xs sm:text-sm font-semibold text-[#161412] hover:bg-[#E6CFA3] transition-colors whitespace-nowrap"
          >
            Book Tower Tour
            <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </RoyalSectionHeader>

        {/* Three Frosted Glass Interaction Cues — Desktop/Tablet Only */}
        <div className="hidden md:grid mb-6 grid-cols-3 gap-4">
          {INTERACTION_CUES.map((cue, idx) => {
            const Icon = cue.icon;
            return (
              <GlassScrollReveal key={cue.title} delay={idx * 0.08} yOffset={18}>
                <div className="glass-dark-subtle glass-optical-rim h-full rounded-2xl px-5 py-4 flex items-start gap-3.5">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#C9A96E]/15 border border-[#E6CFA3]/25 text-[#E6CFA3]">
                    <Icon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-sans text-sm font-semibold text-[#FDFBF7]">
                      {cue.title}
                    </p>
                    <p className="mt-0.5 font-sans text-xs text-[#C7BEB2] leading-relaxed">
                      {cue.detail}
                    </p>
                  </div>
                </div>
              </GlassScrollReveal>
            );
          })}
        </div>

        {/* Dedicated Real-Time 3D Masterplan Stage (Mounted lazily near viewport) */}
        <GlassScrollStage tone="dark" sheen={false} className="rounded-3xl">
          <div
            id="masterplan"
            className="rounded-3xl glass-optical-rim border border-white/12 bg-[#14110E] p-1 sm:p-2 shadow-[0_30px_90px_rgba(0,0,0,0.55)]"
          >
            {shouldMount3D ? (
              <Suspense fallback={<Masterplan3DPlaceholder onActivate={() => setShouldMount3D(true)} />}>
                <TownshipCanvas onBookTower={onBookTower} />
              </Suspense>
            ) : (
              <Masterplan3DPlaceholder onActivate={() => setShouldMount3D(true)} />
            )}
          </div>
        </GlassScrollStage>

        {/* Bottom Architectural Strip — Desktop/Tablet Only */}
        <div className="hidden sm:flex mt-5 flex-wrap items-center justify-between gap-3 px-1 font-sans text-xs text-[#C7BEB2]">
          <span className="inline-flex items-center gap-2">
            <Maximize2 className="w-3.5 h-3.5 text-[#E6CFA3]" />
            Drag to orbit · Scroll or pinch deeply into a tower to unlock 1, 2 &amp; 3 BHK interior cutaways
          </span>
          <button
            type="button"
            onClick={onOpenFloorPlanPdf}
            className="font-semibold text-[#E6CFA3] underline underline-offset-4 hover:text-white transition-colors whitespace-nowrap"
          >
            Inspect Official E-Block Furniture Layout (PDF)
          </button>
        </div>
      </div>
    </section>
  );
}
