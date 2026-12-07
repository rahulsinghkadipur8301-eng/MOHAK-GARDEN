import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { AMENITY_ZONES } from '../data/propertyData';
import { ResilientImage } from './ResilientImage';
import { RoyalSectionHeader } from './RoyalSectionHeader';
import { GlassScrollReveal, GlassScrollStage, ParallaxGlassMedia } from './LuxuryGlassScroll';

interface AmenitiesShowcaseProps {
  onTourClubhouse: (zoneName: string) => void;
}

export function AmenitiesShowcase({ onTourClubhouse }: AmenitiesShowcaseProps) {
  const [activeId, setActiveId] = useState<string>(AMENITY_ZONES[0].id);
  const activeZone = AMENITY_ZONES.find((z) => z.id === activeId) ?? AMENITY_ZONES[0];

  return (
    <section
      id="amenities"
      data-testid="amenities-showcase-section"
      className="relative scroll-mt-24 border-t border-[#161412]/8 bg-[#F8F5F0] py-12 sm:py-28 overflow-hidden"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <RoyalSectionHeader
          eyebrow="Lifestyle & Amenities"
          title="Spaces designed for every hour of community life."
          subtitle="Explore verified lifestyle offerings across Mohak Garden City — from the illuminated double-height clubhouse and sports turf to vehicle-free botanical garden promenades."
        >
          <div
            className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2"
            role="tablist"
            aria-label="Township Amenity Zones"
          >
            {AMENITY_ZONES.map((zone) => {
              const active = zone.id === activeZone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveId(zone.id)}
                  className={`min-h-[38px] sm:min-h-[42px] px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl font-sans text-[11px] sm:text-sm font-medium transition-all whitespace-nowrap ${
                    active
                      ? 'bg-[#161412] text-[#FDFBF7] shadow-sm'
                      : 'bg-[#FDFBF7] border border-[#161412]/12 text-[#4A433B] hover:border-[#8E6E42]'
                  }`}
                >
                  {zone.name}
                </button>
              );
            })}
          </div>
        </RoyalSectionHeader>

        {/* Full-Width Immersive Architectural Stage with Layered Frosted Glass Amenity Panel */}
        <GlassScrollStage tone="dark" className="rounded-3xl">
          <div className="relative overflow-hidden rounded-3xl border border-[#161412]/10 bg-[#141210] shadow-[0_28px_70px_rgba(22,20,18,0.12)]">
            <div className="relative h-[300px] sm:h-[480px] lg:h-[640px] w-full">
              <ParallaxGlassMedia className="absolute inset-0 h-full w-full" intensity={5}>
                {AMENITY_ZONES.map((zone) => {
                  const active = zone.id === activeZone.id;
                  return (
                    <div
                      key={zone.id}
                      aria-hidden={!active}
                      className={`absolute inset-0 transition-all duration-700 ease-out ${
                        active ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.04] pointer-events-none'
                      }`}
                    >
                      <ResilientImage
                        src={zone.image}
                        alt={`${zone.name} at Mohak Garden City`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  );
                })}
              </ParallaxGlassMedia>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0D0C0A]/70 via-[#0D0C0A]/12 to-transparent lg:bg-gradient-to-l lg:from-[#0D0C0A]/86 lg:via-[#0D0C0A]/26 lg:to-transparent"
              />

              {/* Desktop Translucent Frosted Glass Card on Right — Architecture Breathes Behind It */}
              <div className="hidden lg:flex absolute inset-y-6 right-6 z-20 w-[470px] flex-col justify-between gap-4 overflow-y-auto glass-dark glass-optical-rim rounded-3xl p-6 text-[#FDFBF7]">
              <div>
                <div className="flex items-center gap-2 font-sans text-xs text-[#E6CFA3]">
                  <span className="font-mono font-semibold">{activeZone.count}</span>
                  <span aria-hidden="true">·</span>
                  <span>Podium &amp; Community Level</span>
                </div>
                <h3 className="mt-1.5 font-display text-3xl font-medium text-[#FDFBF7] leading-snug">
                  {activeZone.name}
                </h3>
                <p className="mt-2 font-sans text-sm text-[#E0D9CE] leading-relaxed">
                  {activeZone.description}
                </p>

                <ul className="mt-4 grid grid-cols-1 gap-1.5 border-t border-white/12 pt-3.5">
                  {activeZone.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 font-sans text-xs text-[#F2ECE2] leading-snug">
                      <Check className="w-3.5 h-3.5 text-[#E6CFA3] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3.5 border-t border-white/12 flex items-center justify-between gap-3 shrink-0">
                <span className="font-sans text-xs text-[#CEC5B9]">Vehicle-free central garden design</span>
                <button
                  type="button"
                  onClick={() => onTourClubhouse(activeZone.name)}
                  className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-[#E6CFA3] hover:text-white transition-colors whitespace-nowrap"
                >
                  Tour Amenities
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Mobile & Tablet Concise Card Below Visual (Top 4 Key Highlights on Mobile) */}
          <div className="lg:hidden bg-[#161412] text-[#FDFBF7] p-4 sm:p-7 border-t border-white/10">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-xl sm:text-3xl font-medium">{activeZone.name}</h3>
              <span className="font-mono text-[11px] font-semibold text-[#E6CFA3] shrink-0">{activeZone.count}</span>
            </div>
            <p className="hidden sm:block mt-2 font-sans text-sm text-[#DDD5C9] leading-relaxed">
              {activeZone.description}
            </p>
            <ul className="mt-3 sm:mt-4 grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2 border-t border-white/10 pt-3 sm:pt-4">
              {activeZone.items.map((item, idx) => (
                <li
                  key={item}
                  className={`${idx >= 4 ? 'hidden sm:flex' : 'flex'} items-start gap-2 font-sans text-xs sm:text-sm text-[#EFE9DF]`}
                >
                  <Check className="w-3.5 h-3.5 text-[#E6CFA3] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-3">
              <span className="font-sans text-[11px] sm:text-xs text-[#C7BEB2]">Vehicle-free podium</span>
              <button
                type="button"
                onClick={() => onTourClubhouse(activeZone.name)}
                className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-[#E6CFA3] whitespace-nowrap"
              >
                Tour Amenities
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          </div>
        </GlassScrollStage>

        {/* Visual Amenity Quick Strip (4 Verified Architectural Views) */}
        <div className="mt-4 sm:mt-6 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {AMENITY_ZONES.map((zone, idx) => {
            const selected = zone.id === activeZone.id;
            return (
              <GlassScrollReveal key={zone.id} delay={idx * 0.07} yOffset={18}>
                <button
                  type="button"
                  onClick={() => setActiveId(zone.id)}
                  className={`group w-full h-full text-left rounded-2xl overflow-hidden border transition-all ${
                    selected
                      ? 'border-[#161412] bg-[#FDFBF7] shadow-md'
                      : 'border-[#161412]/10 bg-[#FDFBF7]/75 hover:border-[#8E6E42]'
                  }`}
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#E4DDD1]">
                    <ResilientImage
                      src={zone.image}
                      alt={zone.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3 sm:p-4">
                    <p className="hidden sm:block font-mono text-[10px] tracking-[0.12em] text-[#8E6E42]">{zone.count}</p>
                    <p className="font-display text-sm sm:text-lg font-medium text-[#161412] leading-snug mt-0.5">
                      {zone.name}
                    </p>
                  </div>
                </button>
              </GlassScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
