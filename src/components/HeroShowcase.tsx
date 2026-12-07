import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight, FileText, Play } from 'lucide-react';
import { ASSET_IMAGES } from '../data/propertyData';
import type { ConfigType } from '../utils/propertyLogic';
import { APPLE_LUXURY_EASE } from './LuxuryGlassScroll';
import { WhatsAppIcon, buildWhatsAppHref } from './WhatsAppConnect';

interface HeroSlide {
  id: string;
  image: string;
  alt: string;
  eyebrow: string;
  mobileEyebrow: string;
  tagline: string;
  caption: string;
  sceneLabel: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'illuminated-oasis',
    image: ASSET_IMAGES.heroOasis,
    alt: 'Mohak Garden City Virar East — wide-angle view of 7 illuminated 22-storey residential towers and central landscaped oasis',
    eyebrow: 'Virar East, Maharashtra · MahaRERA PR1240002600967',
    mobileEyebrow: 'Virar East · PR1240002600967',
    tagline: 'A New Perspective on Living.',
    caption:
      'An approx. 16-acre gated residential development off Virar East by Mohak Group — bringing together 7 iconic 22-storey towers, landscaped central courtyards, and thoughtfully planned 1, 2 & 3 BHK homes.',
    sceneLabel: 'Illuminated Oasis',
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
    sceneLabel: '7-Tower Vista',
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
    sceneLabel: 'Evening Clubhouse',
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
    sceneLabel: 'Sunlit Gardens',
  },
];

const SLIDE_DURATION_MS = 6800;
const BRAND_WORDS = ['MOHAK', 'GARDEN', 'CITY'];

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
  const heroRef = useRef<HTMLElement | null>(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isPaused, setIsPaused] = useState(false);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    mass: 0.45,
  });

  // Apple-level scroll-linked optical depth & glass elevation
  const bgScale = useTransform(smoothScroll, [0, 1], [1, 1.15]);
  const bgY = useTransform(smoothScroll, [0, 1], ['0%', '16%']);
  const contentOpacity = useTransform(smoothScroll, [0, 0.72], [1, 0.14]);
  const contentY = useTransform(smoothScroll, [0, 0.72], ['0px', '-42px']);
  const contentScale = useTransform(smoothScroll, [0, 0.72], [1, 0.92]);
  const dockY = useTransform(smoothScroll, [0, 0.85], ['0px', '-24px']);
  const dockOpacity = useTransform(smoothScroll, [0, 0.88], [1, 0.68]);

  const goToSlide = useCallback(
    (nextIndex: number, dir?: 1 | -1) => {
      const normalized = (nextIndex + HERO_SLIDES.length) % HERO_SLIDES.length;
      setDirection(dir ?? (normalized >= slideIndex ? 1 : -1));
      setSlideIndex(normalized);
    },
    [slideIndex]
  );

  const handleNextSlide = useCallback(() => {
    setDirection(1);
    setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  const handlePrevSlide = useCallback(() => {
    setDirection(-1);
    setSlideIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  // Graceful luxury auto-advance (pauses while hovering hero controls)
  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, slideIndex]);

  const activeSlide = HERO_SLIDES[slideIndex];
  const nextSlidePreview = HERO_SLIDES[(slideIndex + 1) % HERO_SLIDES.length];
  const whatsappDirectHref = buildWhatsAppHref();
  const taglineWords = activeSlide.tagline.split(' ');

  let runningCharOffset = 0;

  return (
    <section
      ref={heroRef}
      data-testid="hero-oasis-section"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative isolate min-h-[100svh] flex flex-col justify-between overflow-hidden bg-[#0D0C0A] text-[#FDFBF7] pt-16 sm:pt-24"
    >
      {/* Full-Screen Cinematic Multi-Slide Architectural Stage with Directional Wipe + Optical Zoom */}
      <motion.div
        style={{ scale: bgScale, y: bgY }}
        className="absolute inset-0 -z-20 overflow-hidden bg-[#0D0C0A] will-change-transform"
      >
        <AnimatePresence initial={false} custom={direction} mode="sync">
          <motion.div
            key={activeSlide.id}
            custom={direction}
            variants={{
              enter: (dir: number) => ({
                x: dir > 0 ? '8%' : '-8%',
                scale: 1.09,
                opacity: 0,
              }),
              center: {
                x: '0%',
                scale: 1,
                opacity: 1,
              },
              exit: (dir: number) => ({
                x: dir > 0 ? '-6%' : '6%',
                scale: 0.98,
                opacity: 0,
              }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              duration: 1.05,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="absolute inset-0 will-change-transform"
          >
            <img
              src={activeSlide.image}
              alt={activeSlide.alt}
              className="h-full w-full object-cover object-center hero-cinematic-motion"
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Measured Atmospheric Gradient Overlay — Lighter Center Band so Architecture Shines Clearly */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-[#0D0C0A]/72 via-[#0D0C0A]/22 sm:via-[#0D0C0A]/30 to-[#0D0C0A]/88"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(11,10,9,0.44)_0%,rgba(11,10,9,0.12)_55%,rgba(11,10,9,0.62)_100%)]"
      />

      {/* Centered Editorial Hero Presentation — Pushed Gently Lower on Mobile So Towers Remain Open */}
      <motion.div
        style={{ opacity: contentOpacity, y: contentY, scale: contentScale }}
        className="relative mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 flex-1 flex flex-col items-center justify-end sm:justify-center text-center pb-4 sm:py-6 will-change-transform"
      >
        {/* Subtle Breathing Light Golden Aura Behind Hero Display Lockup */}
        <div
          aria-hidden="true"
          className="hero-gold-aura pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-48 w-[84vw] max-w-[720px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(236,202,132,0.26)_0%,rgba(201,169,110,0.10)_46%,rgba(201,169,110,0)_74%)] blur-2xl -z-10"
        />

        {/* Synchronized Kinetic Eyebrow with Drawing Champagne Hairlines */}
        <div className="min-h-[24px] sm:min-h-[28px] flex items-center justify-center py-0.5">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeSlide.id}-eyebrow`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.62, ease: APPLE_LUXURY_EASE }}
              className="inline-flex items-center gap-2.5 sm:gap-3.5"
            >
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: 0.72, delay: 0.08, ease: APPLE_LUXURY_EASE }}
                className="hidden sm:inline-block h-[1px] w-10 origin-right bg-gradient-to-r from-transparent to-[#F2D59B]"
              />
              <motion.p
                initial={{ letterSpacing: '0.28em' }}
                animate={{ letterSpacing: '0.18em' }}
                transition={{ duration: 0.85, ease: APPLE_LUXURY_EASE }}
                className="font-sans text-[10px] sm:text-[13px] font-medium text-[#F6DFB0] hero-gold-eyebrow"
              >
                <span className="sm:hidden">{activeSlide.mobileEyebrow}</span>
                <span className="hidden sm:inline">{activeSlide.eyebrow}</span>
              </motion.p>
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: 0.72, delay: 0.08, ease: APPLE_LUXURY_EASE }}
                className="hidden sm:inline-block h-[1px] w-10 origin-left bg-gradient-to-l from-transparent to-[#F2D59B]"
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Architectural Display Headline — Per-Character 3D Luxury Kinetic Reveal + Golden Specular Sweep */}
        <div
          className="relative mt-2 sm:mt-3.5 py-2 sm:py-2.5"
          style={{ perspective: '900px' }}
        >
          {/* Sweeping Champagne Glint Beam clipped inside its own decorative layer */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <motion.span
              key={`${activeSlide.id}-glint`}
              initial={{ x: '-120%', opacity: 0 }}
              animate={{ x: '150%', opacity: [0, 0.7, 0] }}
              transition={{ duration: 1.45, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 left-0 w-1/3 -skew-x-[24deg] bg-gradient-to-r from-transparent via-[#FFF4D6]/30 to-transparent blur-md"
            />
          </div>

          <h1
            data-testid="hero-brand-title"
            aria-label="MOHAK GARDEN CITY"
            className="font-display text-[32px] sm:text-7xl lg:text-[88px] font-medium tracking-[0.06em] leading-[1.08] text-balance flex flex-wrap items-center justify-center gap-x-2.5 sm:gap-x-5"
          >
            {BRAND_WORDS.map((word) => {
              const wordStart = runningCharOffset;
              runningCharOffset += word.length + 1;
              return (
                <span key={word} className="inline-flex whitespace-nowrap">
                  {word.split('').map((char, charIdx) => {
                    const globalIdx = wordStart + charIdx;
                    return (
                      <motion.span
                        key={`${activeSlide.id}-${word}-${charIdx}`}
                        initial={{
                          opacity: 0,
                          y: 28,
                          rotateX: 48,
                          scale: 0.94,
                          filter: 'blur(6px)',
                        }}
                        animate={{
                          opacity: 1,
                          y: 0,
                          rotateX: 0,
                          scale: 1,
                          filter: 'blur(0px)',
                        }}
                        transition={{
                          duration: 0.6,
                          delay: 0.03 + globalIdx * 0.018,
                          ease: APPLE_LUXURY_EASE,
                        }}
                        className="hero-gold-title inline-block origin-bottom will-change-transform"
                      >
                        {char}
                      </motion.span>
                    );
                  })}
                </span>
              );
            })}
          </h1>
        </div>

        {/* Hairline Illuminated Golden Divider Accent with Kinetic Draw */}
        <motion.div
          key={`${activeSlide.id}-divider`}
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.72, delay: 0.16, ease: APPLE_LUXURY_EASE }}
          className="mt-2 sm:mt-3.5 flex items-center justify-center w-28 sm:w-52 origin-center"
        >
          <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#F2D59B]/85" />
          <span className="mx-2 h-1.5 w-1.5 rotate-45 bg-[#F6E1B4] shadow-[0_0_12px_rgba(246,225,180,0.95)]" />
          <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#F2D59B]/85" />
        </motion.div>

        {/* Kinetic Word-by-Word Masked Tagline + Frosted Glass Shimmer Caption */}
        <div className="mt-2 sm:mt-4 min-h-[30px] sm:min-h-[126px] flex flex-col items-center justify-start">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeSlide.id}-copy`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -8, filter: 'blur(3px)' }}
              transition={{ duration: 0.28, ease: APPLE_LUXURY_EASE }}
              className="flex flex-col items-center"
            >
              <p
                className="font-display italic text-lg sm:text-3xl lg:text-[38px] font-normal tracking-[0.03em] leading-[1.24] text-[#FCECCF] hero-gold-subtitle flex flex-wrap items-center justify-center gap-x-1.5 sm:gap-x-2.5"
                style={{ perspective: '700px' }}
              >
                {taglineWords.map((word, wIdx) => (
                  <span key={`${activeSlide.id}-tw-${wIdx}`} className="inline-block overflow-hidden px-1 py-1 -mx-0.5">
                    <motion.span
                      initial={{ y: '115%', opacity: 0, rotateX: 24 }}
                      animate={{ y: '0%', opacity: 1, rotateX: 0 }}
                      transition={{
                        duration: 0.56,
                        delay: 0.1 + wIdx * 0.048,
                        ease: APPLE_LUXURY_EASE,
                      }}
                      className="inline-block will-change-transform"
                    >
                      {word}
                    </motion.span>
                  </span>
                ))}
              </p>

              {/* Desktop Translucent Luxury Glass Caption Ribbon with Specular Sweep */}
              <motion.div
                initial={{ opacity: 0, y: 14, scale: 0.98, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                transition={{ duration: 0.62, delay: 0.2, ease: APPLE_LUXURY_EASE }}
                className="hidden sm:block mt-4 max-w-2xl rounded-2xl hero-glass-ribbon px-6 py-3.5 will-change-transform"
              >
                <p className="relative z-10 font-sans text-[15px] text-[#F6F1E8] leading-relaxed text-balance drop-shadow-[0_1px_8px_rgba(0,0,0,0.65)]">
                  {activeSlide.caption}
                </p>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Primary & Secondary Luxury Glass CTAs (Compact 2-Action Row on Mobile; Full Bar on Desktop) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.82, delay: 0.34, ease: APPLE_LUXURY_EASE }}
          className="mt-3.5 sm:mt-7 w-full sm:w-auto flex items-center justify-center gap-2 sm:gap-3 max-w-sm sm:max-w-none"
        >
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

          {/* Desktop Secondary Film & WhatsApp Actions (WhatsApp is already pinned in mobile bottom bar) */}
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
        </motion.div>

        {/* Luxury Frosted Glass Slide Transition Controller */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.44, ease: APPLE_LUXURY_EASE }}
          data-testid="hero-slide-controls"
          className="mt-3 sm:mt-6 inline-flex items-center gap-2.5 sm:gap-4 rounded-full glass-dark-subtle glass-optical-rim px-2.5 sm:px-4 py-1.5 sm:py-2"
        >
          <button
            type="button"
            data-testid="hero-prev-slide-btn"
            onClick={handlePrevSlide}
            aria-label="Previous architectural slide"
            className="inline-flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full border border-white/15 text-[#F2E6D0] hover:bg-white/15 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>

          {/* Animated Progress Segments */}
          <div className="flex items-center gap-1.5 sm:gap-2" role="tablist" aria-label="Hero Architectural Slides">
            {HERO_SLIDES.map((slide, idx) => {
              const isActive = idx === slideIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`View slide ${idx + 1}: ${slide.sceneLabel}`}
                  onClick={() => goToSlide(idx, idx >= slideIndex ? 1 : -1)}
                  className="relative h-1.5 w-6 sm:w-10 rounded-full bg-white/20 overflow-hidden transition-all"
                >
                  {isActive && (
                    <motion.span
                      key={`${slide.id}-${isPaused ? 'paused' : 'play'}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: isPaused ? 0.55 : 1 }}
                      transition={{
                        duration: isPaused ? 0.25 : SLIDE_DURATION_MS / 1000,
                        ease: 'linear',
                      }}
                      className="absolute inset-0 origin-left rounded-full bg-[#E6CFA3]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <span className="hidden sm:inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-[#E6CFA3] pl-1 whitespace-nowrap">
            <span>0{slideIndex + 1} / 0{HERO_SLIDES.length}</span>
            <span className="text-white/30" aria-hidden="true">·</span>
            <span className="font-sans text-xs text-[#E5DDD0] whitespace-nowrap">
              Next: {nextSlidePreview.sceneLabel}
            </span>
          </span>

          <button
            type="button"
            data-testid="hero-next-slide-btn"
            onClick={handleNextSlide}
            aria-label={`Next slide: ${nextSlidePreview.sceneLabel}`}
            className="inline-flex items-center gap-1 h-7 sm:h-8 rounded-full bg-[#FDFBF7]/15 border border-white/20 px-2.5 sm:px-3 font-sans text-xs font-medium text-[#FDFBF7] hover:bg-[#E6CFA3] hover:text-[#161412] transition-colors whitespace-nowrap"
          >
            <span className="hidden sm:inline">Next Slide</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      </motion.div>

      {/* Bottom Floating Translucent Glass Information Panel — Scroll-Linked Elevation + Glass Sheen */}
      <motion.div
        style={{ y: dockY, opacity: dockOpacity }}
        className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 pb-20 sm:pb-7 will-change-transform"
      >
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

        {/* Desktop-tablet only compact scroll cue (mobile keeps hero cleanly unobstructed) */}
        <div className="mt-3 hidden sm:flex lg:hidden justify-center">
          <a
            href="#overview"
            className="inline-flex items-center gap-1.5 font-sans text-[11px] font-medium tracking-[0.18em] text-[#E6CFA3]/90"
          >
            Scroll to explore
            <ArrowDown className="w-3.5 h-3.5" />
          </a>
        </div>
      </motion.div>
    </section>
  );
}
