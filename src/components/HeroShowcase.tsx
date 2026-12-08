import { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, FileText, Play } from 'lucide-react';
import { ASSET_IMAGES } from '../data/propertyData';
import type { ConfigType } from '../utils/propertyLogic';
import { WhatsAppIcon, buildWhatsAppHref } from './WhatsAppConnect';

interface HeroSlide {
  id: string;
  image: string;
  mobileImage?: string;
  alt: string;
  eyebrow: string;
  mobileEyebrow: string;
  tagline: string;
  caption: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'illuminated-oasis',
    image: ASSET_IMAGES.heroOasis,
    mobileImage: ASSET_IMAGES.heroOasisMobile,
    alt: 'Mohak Garden City Virar East — wide-angle view of 7 illuminated 22-storey residential towers and central landscaped oasis',
    eyebrow: 'Virar East, Maharashtra · MahaRERA PR1240002600967',
    mobileEyebrow: 'Virar East · PR1240002600967',
    tagline: 'A New Perspective on Living.',
    caption:
      'An approx. 16-acre gated residential development off Virar East by Mohak Group — bringing together 7 iconic 22-storey towers, landscaped central courtyards, and thoughtfully planned 1, 2 & 3 BHK homes.',
  },
  {
    id: 'seven-towers-aerial',
    image: ASSET_IMAGES.aerialSevenTowers,
    alt: 'Mohak Garden City Virar East — aerial view of seven 22-storey residential towers surrounded by open green landscapes',
    eyebrow: 'Approx. 16-Acre Gated Township · 7 Iconic Towers',
    mobileEyebrow: '16 Acres · 7 Iconic Towers',
    tagline: 'Elevated 22-Storey Architecture.',
    caption:
      'Seven thoughtfully oriented 22-storey residential towers designed around vehicle-free landscaped avenues, natural cross-ventilation, and open skyline views across Virar East.',
  },
  {
    id: 'clubhouse-evening',
    image: ASSET_IMAGES.clubhouseEvening,
    alt: 'Mohak Garden City Virar East — illuminated double-height sandstone and glass clubhouse pavilion with water fountain cascade at dusk',
    eyebrow: 'Lifestyle & Community · Double-Height Clubhouse',
    mobileEyebrow: 'Double-Height Clubhouse',
    tagline: 'Evenings Shaped by Water & Light.',
    caption:
      'An architectural glass-and-sandstone clubhouse framed by an illuminated fountain cascade, upper lounge terrace, fitness studio, and serene botanical seating courts.',
  },
  {
    id: 'courtyard-gardens',
    image: ASSET_IMAGES.clubhouseDay,
    alt: 'Mohak Garden City Virar East — sunlit clubhouse viewing terrace, reflective pool, and landscaped residential gardens',
    eyebrow: 'Prime Address · Next to D-Mart, Virar East',
    mobileEyebrow: 'Next to D-Mart · Virar East',
    tagline: 'Calm Green Courtyards. Swift Connectivity.',
    caption:
      'Step from sunlit botanical promenades and family recreation zones straight to D-Mart, Virar Railway Station, schools, and daily essentials minutes away.',
  },
];

const SLIDE_DURATION_MS = 6800;

interface HeroShowcaseProps {
  onBookVisit: (config?: ConfigType, context?: string) => void;
  onOpenFloorPlanPdf: () => void;
  onWatchFilm: (reelId?: string) => void;
  onOpenWhatsApp: () => void;
}

export function HeroShowcase({
  onBookVisit,
  onOpenFloorPlanPdf,
  onWatchFilm,
  onOpenWhatsApp,
}: HeroShowcaseProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [prevSlideIndex, setPrevSlideIndex] = useState<number | null>(null);
  const [loadedSlides, setLoadedSlides] = useState<Record<number, boolean>>({ 0: true });

  // Automatic cinematic crossfade across all 4 architectural slides (preloads next slide right before transition)
  useEffect(() => {
    const preloadTimer = window.setTimeout(() => {
      const nextIdx = (slideIndex + 1) % HERO_SLIDES.length;
      setLoadedSlides((prev) => (prev[nextIdx] ? prev : { ...prev, [nextIdx]: true }));
    }, SLIDE_DURATION_MS - 1400);

    const advanceTimer = window.setTimeout(() => {
      setPrevSlideIndex(slideIndex);
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_DURATION_MS);

    return () => {
      window.clearTimeout(preloadTimer);
      window.clearTimeout(advanceTimer);
    };
  }, [slideIndex]);

  const activeSlide = HERO_SLIDES[slideIndex];
  const whatsappDirectHref = buildWhatsAppHref();

  return (
    <section
      data-testid="hero-oasis-section"
      className="relative isolate min-h-[100svh] flex flex-col justify-between overflow-hidden bg-[#0D0C0A] text-[#FDFBF7] pt-16 sm:pt-24"
    >
      {/* Full-Screen Cinematic Multi-Slide Architectural Stage — Slide 0 Paints Instantly at LCP */}
      <div className="absolute inset-0 -z-20 overflow-hidden bg-[#0D0C0A]">
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === slideIndex;
          const isPrev = idx === prevSlideIndex;
          if (!loadedSlides[idx] && !isActive && !isPrev) {
            return null;
          }
          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <img
                src={slide.image}
                srcSet={
                  slide.mobileImage
                    ? `${slide.mobileImage} 768w, ${slide.image} 1440w`
                    : undefined
                }
                sizes={slide.mobileImage ? '100vw' : undefined}
                alt={slide.alt}
                width={1440}
                height={810}
                fetchPriority={idx === 0 ? 'high' : 'low'}
                decoding={idx === 0 ? 'sync' : 'async'}
                loading={idx === 0 ? 'eager' : 'lazy'}
                className="h-full w-full object-cover object-center hero-cinematic-motion"
              />
            </div>
          );
        })}
      </div>

      {/* Measured Atmospheric Gradient Overlay — Lighter Center Band so Architecture Shines Clearly */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-[#0D0C0A]/72 via-[#0D0C0A]/22 sm:via-[#0D0C0A]/30 to-[#0D0C0A]/88"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(11,10,9,0.44)_0%,rgba(11,10,9,0.12)_55%,rgba(11,10,9,0.62)_100%)]"
      />

      {/* Centered Editorial Hero Presentation — Immediate First-Frame Visibility for Ultra-Fast LCP */}
      <div className="relative mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 flex-1 flex flex-col items-center justify-end sm:justify-center text-center pb-4 sm:py-6">
        {/* Subtle Breathing Light Golden Aura Behind Hero Display Lockup */}
        <div
          aria-hidden="true"
          className="hero-gold-aura pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-48 w-[84vw] max-w-[720px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(236,202,132,0.24)_0%,rgba(201,169,110,0.09)_46%,rgba(201,169,110,0)_74%)] -z-10"
        />

        {/* Synchronized Kinetic Eyebrow with Champagne Hairlines */}
        <div className="min-h-[24px] sm:min-h-[28px] flex items-center justify-center py-0.5">
          <div
            key={`${activeSlide.id}-eyebrow`}
            className="hero-copy-enter inline-flex items-center gap-2.5 sm:gap-3.5"
          >
            <span
              aria-hidden="true"
              className="hidden sm:inline-block h-[1px] w-10 bg-gradient-to-r from-transparent to-[#F2D59B]"
            />
            <p className="font-sans text-[10px] sm:text-[13px] font-medium tracking-[0.18em] text-[#F6DFB0] hero-gold-eyebrow">
              <span className="sm:hidden">{activeSlide.mobileEyebrow}</span>
              <span className="hidden sm:inline">{activeSlide.eyebrow}</span>
            </p>
            <span
              aria-hidden="true"
              className="hidden sm:inline-block h-[1px] w-10 bg-gradient-to-l from-transparent to-[#F2D59B]"
            />
          </div>
        </div>

        {/* Single-Layer Golden Architectural Display Headline + Specular Glint Sweep (Zero GPU Filter Stall) */}
        <div className="relative mt-2 sm:mt-3.5 py-2 sm:py-2.5">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <span
              key={`${activeSlide.id}-glint`}
              className="hero-glint-sweep absolute inset-y-0 left-0 w-1/3 -skew-x-[24deg] bg-gradient-to-r from-transparent via-[#FFF4D6]/26 to-transparent"
            />
          </div>

          <div className="hero-gold-title-wrap">
            <h1
              data-testid="hero-brand-title"
              className="hero-gold-title font-display text-[32px] sm:text-7xl lg:text-[88px] font-medium tracking-[0.06em] leading-[1.08] text-balance"
            >
              MOHAK GARDEN CITY
            </h1>
          </div>
        </div>

        {/* Hairline Illuminated Golden Divider Accent */}
        <div
          aria-hidden="true"
          className="mt-2 sm:mt-3.5 flex items-center justify-center w-28 sm:w-52"
        >
          <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#F2D59B]/85" />
          <span className="mx-2 h-1.5 w-1.5 rotate-45 bg-[#F6E1B4] shadow-[0_0_12px_rgba(246,225,180,0.95)]" />
          <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#F2D59B]/85" />
        </div>

        {/* Kinetic Tagline + Frosted Glass Shimmer Caption */}
        <div className="mt-2 sm:mt-4 min-h-[30px] sm:min-h-[126px] flex flex-col items-center justify-start">
          <div key={`${activeSlide.id}-copy`} className="hero-copy-enter flex flex-col items-center">
            <p className="font-display italic text-lg sm:text-3xl lg:text-[38px] font-normal tracking-[0.03em] leading-[1.24] text-[#FCECCF] hero-gold-subtitle">
              {activeSlide.tagline}
            </p>

            {/* Desktop Translucent Luxury Glass Caption Ribbon with Specular Sweep */}
            <div className="hidden sm:block mt-4 max-w-2xl rounded-2xl hero-glass-ribbon px-6 py-3.5">
              <p className="relative z-10 font-sans text-[15px] text-[#F6F1E8] leading-relaxed text-balance drop-shadow-[0_1px_8px_rgba(0,0,0,0.65)]">
                {activeSlide.caption}
              </p>
            </div>
          </div>
        </div>

        {/* Primary & Secondary Luxury Glass CTAs */}
        <div className="mt-3.5 sm:mt-7 w-full sm:w-auto flex items-center justify-center gap-2 sm:gap-3 max-w-sm sm:max-w-none">
          <a
            href="#overview"
            className="group flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[42px] sm:min-h-[48px] rounded-xl bg-[#FDFBF7] px-4 sm:px-7 py-2 sm:py-3 font-sans text-xs sm:text-sm font-semibold text-[#161412] hover:bg-[#E6CFA3] transition-colors shadow-[0_14px_34px_rgba(0,0,0,0.32)] whitespace-nowrap"
          >
            Explore Project
            <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:translate-x-0.5" />
          </a>

          <button
            type="button"
            onClick={() => onBookVisit('2 BHK', 'Private Site Visit — Mohak Garden City')}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[42px] sm:min-h-[48px] rounded-xl glass-dark-subtle glass-optical-rim px-4 sm:px-6 py-2 sm:py-3 font-sans text-xs sm:text-sm font-medium text-[#FDFBF7] hover:bg-white/15 transition-colors whitespace-nowrap"
          >
            Site Visit
          </button>

          {/* Desktop Secondary Film & WhatsApp Actions */}
          <div className="hidden sm:flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onWatchFilm('township-walkthrough')}
              className="inline-flex items-center justify-center gap-2 min-h-[46px] rounded-xl glass-dark-subtle glass-optical-rim px-4 py-2 font-sans text-sm font-medium text-[#F2E6D0] hover:bg-white/15 transition-colors whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-current text-[#E6CFA3]" />
              Project Film
            </button>

            {whatsappDirectHref ? (
              <a
                href={whatsappDirectHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[46px] rounded-xl glass-dark-subtle glass-optical-rim px-4 py-2 font-sans text-sm font-medium text-[#E8FFF0] hover:bg-[#25D366]/25 transition-colors whitespace-nowrap"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                WhatsApp
              </a>
            ) : (
              <button
                type="button"
                onClick={onOpenWhatsApp}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] rounded-xl glass-dark-subtle glass-optical-rim px-4 py-2 font-sans text-sm font-medium text-[#E8FFF0] hover:bg-[#25D366]/25 transition-colors whitespace-nowrap"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                WhatsApp
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Floating Translucent Glass Information Panel */}
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 pb-20 sm:pb-7">
        <div className="hero-glass-ribbon glass-optical-rim rounded-2xl px-3 py-2.5 sm:p-5">
          <div className="relative z-10 grid grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-4 lg:gap-6 items-center">
            <button
              type="button"
              onClick={() => onBookVisit('1 BHK', '1 BHK (425+ Usable Sq.ft.) Enquiry')}
              className="text-left group"
            >
              <p className="font-sans text-[10px] sm:text-[11px] font-medium tracking-[0.08em] sm:tracking-[0.12em] text-[#D8CFC2]">
                1 BHK<span className="hidden sm:inline"> · 425+ Sq.ft.</span>
              </p>
              <p className="mt-0.5 sm:mt-1 font-mono text-sm sm:text-xl font-semibold text-[#FDFBF7] group-hover:text-[#E6CFA3] transition-colors whitespace-nowrap">
                ₹33.90 L*
              </p>
            </button>

            <button
              type="button"
              onClick={() => onBookVisit('2 BHK', '2 BHK (680+ Usable Sq.ft.) Enquiry')}
              className="text-left group border-l border-white/15 pl-2.5 sm:pl-4 lg:pl-6"
            >
              <p className="font-sans text-[10px] sm:text-[11px] font-medium tracking-[0.08em] sm:tracking-[0.12em] text-[#D8CFC2]">
                2 BHK<span className="hidden sm:inline"> · 680+ Sq.ft.</span>
              </p>
              <p className="mt-0.5 sm:mt-1 font-mono text-sm sm:text-xl font-semibold text-[#FDFBF7] group-hover:text-[#E6CFA3] transition-colors whitespace-nowrap">
                ₹60.00 L*
              </p>
            </button>

            <button
              type="button"
              onClick={() => onBookVisit('3 BHK', '3 BHK (790+ Usable Sq.ft.) Enquiry')}
              className="text-left group border-l border-white/15 pl-2.5 sm:pl-4 lg:pl-6"
            >
              <p className="font-sans text-[10px] sm:text-[11px] font-medium tracking-[0.08em] sm:tracking-[0.12em] text-[#D8CFC2]">
                3 BHK<span className="hidden sm:inline"> · 790+ Sq.ft.</span>
              </p>
              <p className="mt-0.5 sm:mt-1 font-mono text-sm sm:text-xl font-semibold text-[#FDFBF7] group-hover:text-[#E6CFA3] transition-colors whitespace-nowrap">
                ₹77.50 L*
              </p>
            </button>

            <button
              type="button"
              onClick={onOpenFloorPlanPdf}
              className="hidden lg:block text-left group lg:border-l lg:border-white/15 lg:pl-6"
            >
              <p className="font-sans text-[11px] font-medium tracking-[0.12em] text-[#D8CFC2]">
                Approved Plan
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 font-sans text-sm font-semibold text-[#E6CFA3] group-hover:text-white transition-colors">
                <FileText className="w-3.5 h-3.5 shrink-0" />
                E-Block Layout PDF
              </p>
            </button>

            {/* Sophisticated Scroll-to-Explore Indicator */}
            <a
              href="#overview"
              aria-label="Scroll down to Project Overview"
              className="hidden lg:flex items-center justify-end gap-3 lg:border-l lg:border-white/15 lg:pl-6 group"
            >
              <div className="text-right">
                <p className="font-sans text-[11px] font-medium tracking-[0.16em] text-[#E6CFA3]">
                  Scroll
                </p>
                <p className="font-sans text-xs text-[#D8CFC2] group-hover:text-white transition-colors">
                  Explore Township
                </p>
              </div>
              <div className="relative flex h-10 w-6 items-center justify-center rounded-full border border-white/25 overflow-hidden">
                <span className="scroll-indicator-beam h-3 w-[1.5px] rounded-full bg-[#E6CFA3]" />
              </div>
            </a>
          </div>
        </div>

        {/* Desktop-tablet only compact scroll cue */}
        <div className="mt-3 hidden sm:flex lg:hidden justify-center">
          <a
            href="#overview"
            className="inline-flex items-center gap-1.5 font-sans text-[11px] font-medium tracking-[0.18em] text-[#E6CFA3]/90"
          >
            Scroll to explore
            <ArrowDown className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
