import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { ASSET_IMAGES } from '../data/propertyData';
import { ResilientImage } from './ResilientImage';
import { RoyalSectionHeader } from './RoyalSectionHeader';
import { GlassScrollReveal, GlassScrollStage, ParallaxGlassMedia } from './LuxuryGlassScroll';

interface StoryChapter {
  id: string;
  index: string;
  kicker: string;
  title: string;
  description: string;
  caption: string;
  image: string;
  points: string[];
}

const OVERVIEW_CHAPTERS: StoryChapter[] = [
  {
    id: 'scale',
    index: '01',
    kicker: 'Masterplan Scale · Off Virar East',
    title: 'An approx. 16-acre gated residential township.',
    description:
      'Mohak Garden City brings planned residential scale to Virar East — organizing 7 iconic 22-storey towers around open landscaped grounds, wide internal avenues, and controlled entry.',
    caption: 'Actual Architectural Render · 7 Iconic 22-Storey Towers across approx. 16 Acres',
    image: ASSET_IMAGES.aerialSevenTowers,
    points: [
      'Gated residential community registered under MahaRERA PR1240002600967',
      'Seven 22-storey towers framing open green central spaces',
      'Smartly planned 1, 2 & 3 BHK layouts with practical space utilization',
    ],
  },
  {
    id: 'gardens',
    index: '02',
    kicker: 'Green Surroundings & Open Living',
    title: 'Vehicle-free botanical courtyards between every tower.',
    description:
      'Stepping-stone garden walks, checkered lawns, shaded seating pavilions, and landscaped greenery sit directly at the heart of the development so daily life unfolds in calm surroundings.',
    caption: 'Actual Architectural Render · Stepping-Stone Botanical Courtyard',
    image: ASSET_IMAGES.courtyardGarden,
    points: [
      'Checkered lawn promenade and stepping-stone walkways',
      'Dedicated children’s play park, sports turf, and amphitheatre deck',
      'Peaceful residential neighborhood off Virar East',
    ],
  },
  {
    id: 'lifestyle',
    index: '03',
    kicker: 'Clubhouse & Daily Connectivity',
    title: 'Elevated community spaces, minutes from Virar Station.',
    description:
      'From the illuminated double-height clubhouse and fountain court to walking-distance access to D-Mart and swift connectivity to Virar Railway Station, convenience is woven into the address.',
    caption: 'Actual Architectural Render · Evening Clubhouse & Illuminated Fountain Court',
    image: ASSET_IMAGES.clubhouseEvening,
    points: [
      'Double-height clubhouse with upper terrace and reflective fountain court',
      'Next to D-Mart on Virar–Nalasopara Link Road, Virar (East)',
      'Rapid access to Virar Railway Station, McDonald’s, and Croma',
    ],
  },
];

interface VerifiedStat {
  target: number;
  suffix: string;
  label: string;
  sublabel: string;
}

const VERIFIED_STATS: VerifiedStat[] = [
  { target: 16, suffix: ' Acres', label: 'Approx. Land Parcel', sublabel: 'Planned Gated Township' },
  { target: 7, suffix: ' Towers', label: 'Residential Wings', sublabel: 'Unified Masterplan' },
  { target: 22, suffix: ' Storeys', label: 'Iconic Elevation', sublabel: 'Skyline Views' },
  { target: 3, suffix: ' Choices', label: '1, 2 & 3 BHK Homes', sublabel: '425+ to 790+ Usable Sq.ft.' },
];

function AnimatedCounter({ target, suffix, active }: { target: number; suffix: string; active: boolean }) {
  const [value, setValue] = useState(target);

  useEffect(() => {
    if (!active) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setValue(target);
      return;
    }

    let frame = 0;
    const start = performance.now();
    const duration = 720;

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.max(1, Math.round(eased * target)));
      if (progress < 1) {
        frame = requestAnimationFrame(step);
      }
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [active, target]);

  return (
    <span className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#FDFBF7] tabular-nums leading-tight">
      {value}
      <span className="text-lg sm:text-3xl font-normal text-[#E6CFA3]">{suffix}</span>
    </span>
  );
}

interface OverviewStorySectionProps {
  onBookVisit: () => void;
}

export function OverviewStorySection({ onBookVisit }: OverviewStorySectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [statsVisible, setStatsVisible] = useState(false);
  const chapterRefs = useRef<Array<HTMLDivElement | null>>([]);
  const statsRef = useRef<HTMLDivElement | null>(null);

  // Scroll-triggered chapter synchronization for sticky architectural canvas
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.chapterIdx);
            if (!Number.isNaN(idx)) {
              setActiveIndex(idx);
            }
          }
        });
      },
      { rootMargin: '-32% 0px -42% 0px', threshold: 0.1 }
    );

    chapterRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = statsRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setStatsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setStatsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const currentChapter = OVERVIEW_CHAPTERS[activeIndex] ?? OVERVIEW_CHAPTERS[0];

  return (
    <section
      id="overview"
      data-testid="overview-story-section"
      className="relative scroll-mt-24 bg-[#F8F5F0] py-12 sm:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <RoyalSectionHeader
          eyebrow="Project Overview · Mohak Garden City"
          title="Designed around space, light, and enduring township living."
          subtitle="Discover how approx. 16 acres in Virar East come together into seven 22-storey towers, open landscaped courtyards, and effortless everyday connectivity."
        />

        {/* Apple-Style Sticky Architectural Storytelling Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-start">
          {/* Pinned Left Architectural Visual Stage (7 Columns) */}
          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <GlassScrollStage tone="dark" className="rounded-3xl">
              <div className="relative h-[300px] sm:h-[460px] lg:h-[600px] w-full overflow-hidden rounded-3xl border border-[#161412]/10 bg-[#161412] shadow-[0_28px_70px_rgba(22,20,18,0.14)]">
                {OVERVIEW_CHAPTERS.map((chapter, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <div
                      key={chapter.id}
                      aria-hidden={!isActive}
                      className={`absolute inset-0 transition-all duration-700 ease-out ${
                        isActive
                          ? 'opacity-100 scale-100 z-10'
                          : 'opacity-0 scale-[1.04] z-0 pointer-events-none'
                      }`}
                    >
                      <ResilientImage
                        src={chapter.image}
                        alt={chapter.caption}
                        className="h-full w-full object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#0D0C0A]/75 via-[#0D0C0A]/10 to-transparent"
                      />
                    </div>
                  );
                })}

                {/* Floating Translucent Frosted Glass Architectural Caption */}
                <div className="absolute inset-x-3 bottom-3 sm:inset-x-6 sm:bottom-6 z-20">
                  <div className="glass-dark-subtle glass-optical-rim rounded-2xl px-3.5 py-2.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.12em] sm:tracking-[0.14em] text-[#E6CFA3] leading-snug">
                        {currentChapter.index} / 0{OVERVIEW_CHAPTERS.length} · {currentChapter.kicker}
                      </p>
                      <p className="hidden sm:block mt-1 font-sans text-sm text-[#FDFBF7] leading-snug">
                        {currentChapter.caption}
                      </p>
                    </div>

                    {/* Interactive Chapter Dots */}
                    <div className="flex items-center gap-1.5 shrink-0" role="tablist" aria-label="Overview Chapters">
                      {OVERVIEW_CHAPTERS.map((ch, idx) => (
                        <button
                          key={ch.id}
                          type="button"
                          role="tab"
                          aria-selected={idx === activeIndex}
                          aria-label={`View chapter ${ch.index}: ${ch.title}`}
                          onClick={() => setActiveIndex(idx)}
                          className={`h-2 rounded-full transition-all ${
                            idx === activeIndex
                              ? 'w-7 bg-[#E6CFA3]'
                              : 'w-2 bg-white/40 hover:bg-white/75'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </GlassScrollStage>
          </div>

          {/* Mobile Compact Chapter Selector (Shows Only Active Chapter & Essential Points) */}
          <div className="lg:hidden space-y-3">
            <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[#EFEAE1] p-1">
              {OVERVIEW_CHAPTERS.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`min-h-[38px] rounded-xl px-2 py-1.5 font-sans text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    idx === activeIndex
                      ? 'bg-[#161412] text-[#FDFBF7]'
                      : 'text-[#524B43]'
                  }`}
                >
                  {ch.index} · {idx === 0 ? 'Scale' : idx === 1 ? 'Gardens' : 'Clubhouse'}
                </button>
              ))}
            </div>

            <div className="rounded-2xl glass-light-elevated border-[#C9A96E]/35 p-4">
              <h3 className="font-display text-xl font-medium text-[#161412] leading-snug">
                {currentChapter.title}
              </h3>
              <ul className="mt-3 space-y-1.5">
                {currentChapter.points.slice(0, 2).map((pt) => (
                  <li key={pt} className="flex items-start gap-2 font-sans text-xs text-[#2C2824]">
                    <Check className="w-3.5 h-3.5 text-[#8E6E42] shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Desktop Scrollable Editorial Chapters Column (5 Columns) */}
          <div className="hidden lg:block lg:col-span-5 space-y-8">
            {OVERVIEW_CHAPTERS.map((chapter, idx) => {
              const isActive = idx === activeIndex;
              return (
                <GlassScrollReveal key={chapter.id} delay={idx * 0.08}>
                  <div
                    ref={(el) => {
                      chapterRefs.current[idx] = el;
                    }}
                    data-chapter-idx={idx}
                    onClick={() => setActiveIndex(idx)}
                    className={`cursor-pointer rounded-3xl p-7 transition-all duration-300 ${
                      isActive
                        ? 'glass-light-elevated glass-optical-rim border-[#C9A96E]/45 shadow-[0_20px_50px_rgba(22,20,18,0.09)]'
                        : 'bg-[#FDFBF7]/70 border border-[#161412]/8 hover:border-[#C9A96E]/35'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="font-mono font-semibold text-[#8E6E42]">{chapter.index}</span>
                      <span className="font-sans text-[11px] font-medium tracking-[0.14em] text-[#6E655B]">
                        {chapter.kicker}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-3xl font-medium text-[#161412] leading-tight">
                      {chapter.title}
                    </h3>

                    <p className="mt-3 font-sans text-sm text-[#4F4840] leading-relaxed">
                      {chapter.description}
                    </p>

                    <ul className="mt-5 space-y-2.5 border-t border-[#161412]/8 pt-4">
                      {chapter.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2.5 font-sans text-sm text-[#2C2824]">
                          <Check className="w-4 h-4 text-[#8E6E42] shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </GlassScrollReveal>
              );
            })}
          </div>
        </div>

        {/* Verified Township Statistics Strip — Layered Frosted Glass over Mohak Architecture */}
        <GlassScrollStage tone="dark" className="mt-8 sm:mt-20 rounded-3xl">
          <div
            ref={statsRef}
            className="relative overflow-hidden rounded-3xl border border-[#161412]/12 bg-[#141210]"
          >
            <ParallaxGlassMedia className="absolute inset-0 h-full w-full" intensity={6}>
              <ResilientImage
                src={ASSET_IMAGES.clubhouseDay}
                alt="Mohak Garden City sunlit clubhouse terrace and water court"
                className="h-full w-full object-cover opacity-65 sm:opacity-55"
              />
            </ParallaxGlassMedia>
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#0D0C0A]/76 via-[#0D0C0A]/52 to-[#0D0C0A]/72"
            />

            <div className="relative z-10 p-4 sm:p-10">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-6">
                {VERIFIED_STATS.map((stat, idx) => (
                  <GlassScrollReveal key={stat.label} delay={idx * 0.08} yOffset={18}>
                    <div className="glass-dark-subtle glass-optical-rim h-full rounded-2xl p-3.5 sm:p-6 flex flex-col justify-between">
                      <AnimatedCounter
                        target={stat.target}
                        suffix={stat.suffix}
                        active={statsVisible}
                      />
                      <div className="mt-2 sm:mt-3 pt-2 sm:pt-3 border-t border-white/12">
                        <p className="font-sans text-xs sm:text-sm font-semibold text-[#FDFBF7]">{stat.label}</p>
                        <p className="hidden sm:block font-sans text-xs text-[#D5CBC0] mt-0.5">{stat.sublabel}</p>
                      </div>
                    </div>
                  </GlassScrollReveal>
                ))}
              </div>

              <div className="mt-4 sm:mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 border-t border-white/15 pt-4 sm:pt-5 text-[#E8E0D4]">
                <p className="font-sans text-xs sm:text-sm">
                  MahaRERA{' '}
                  <span className="font-mono font-semibold text-[#E6CFA3]">PR1240002600967</span>
                  <span className="hidden sm:inline"> · Off Virar East, Next to D-Mart</span>
                </p>
                <button
                  type="button"
                  onClick={onBookVisit}
                  className="inline-flex items-center justify-center gap-2 min-h-[42px] sm:min-h-[44px] rounded-xl bg-[#FDFBF7] px-4 sm:px-5 py-2 sm:py-2.5 font-sans text-xs sm:text-sm font-semibold text-[#161412] hover:bg-[#E6CFA3] transition-colors whitespace-nowrap shrink-0"
                >
                  Arrange Private Tour
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </GlassScrollStage>
      </div>
    </section>
  );
}
