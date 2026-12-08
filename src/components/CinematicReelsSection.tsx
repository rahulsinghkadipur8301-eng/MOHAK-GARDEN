import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PROJECT_MEDIA } from '../data/projectAssets';
import { RoyalSectionHeader } from './RoyalSectionHeader';
import { GlassScrollReveal } from './LuxuryGlassScroll';

export interface ProjectReelItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  duration: string;
  description: string;
  src: string;
  poster: string;
}

export const PROJECT_REELS: ProjectReelItem[] = [
  {
    id: 'township-walkthrough',
    index: '01',
    title: '16-Acre Township Walkthrough',
    subtitle: 'Official Mohak Garden City Film',
    duration: '01:38',
    description:
      'Step inside the 16-acre gated landmark off Virar East — exploring the grand colonnade arrival, 7 iconic 22-storey towers, lifestyle podium, and MahaRERA-registered planning.',
    src: PROJECT_MEDIA.videos.townshipWalkthrough,
    poster: PROJECT_MEDIA.videoPosters.townshipWalkthrough,
  },
  {
    id: 'construction-progress',
    index: '02',
    title: 'On-Site Construction & Engineering',
    subtitle: 'Live Structural Progress · Virar East',
    duration: '01:04',
    description:
      'Witness rapid high-rise execution on the ground with tower cranes, reinforced podium slabs, and active engineering teams shaping Virar East’s new skyline.',
    src: PROJECT_MEDIA.videos.constructionProgress,
    poster: PROJECT_MEDIA.videoPosters.constructionProgress,
  },
  {
    id: 'channel-partner-meet',
    index: '03',
    title: 'Exclusive Channel Partner Meet',
    subtitle: 'Mumbai’s Next Move · Grand Reveal',
    duration: '01:08',
    description:
      'Highlights from the red-carpet arrival and exclusive channel partner showcase celebrating Virar East’s flagship 16-acre residential launch.',
    src: PROJECT_MEDIA.videos.channelPartnerMeet,
    poster: PROJECT_MEDIA.videoPosters.channelPartnerMeet,
  },
  {
    id: 'grand-launch-highlights',
    index: '04',
    title: 'Grand Launch Evening & Briefing',
    subtitle: 'Project Vision & Launch Announcements',
    duration: '01:29',
    description:
      'Inside the packed Grand Launch evening as real estate leaders unveil pricing advantages, connectivity to Virar Station & D-Mart, and investor momentum.',
    src: PROJECT_MEDIA.videos.grandLaunchHighlights,
    poster: PROJECT_MEDIA.videoPosters.grandLaunchHighlights,
  },
];

interface CinematicReelsSectionProps {
  onBookVisit: () => void;
  externalReelId?: string | null;
  onClearExternalReel?: () => void;
}

export function CinematicReelsSection({
  onBookVisit,
  externalReelId,
  onClearExternalReel,
}: CinematicReelsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [shouldLoadVideos, setShouldLoadVideos] = useState(false);
  const [isSectionInView, setIsSectionInView] = useState(false);
  const [unmutedId, setUnmutedId] = useState<string | null>(null);
  const [pausedMap, setPausedMap] = useState<Record<string, boolean>>({});
  const [userPausedMap, setUserPausedMap] = useState<Record<string, boolean>>({});
  const [theaterIndex, setTheaterIndex] = useState<number | null>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  // Defer attaching the 4 MP4 sources (66 MB total) until user scrolls near #films
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldLoadVideos(true);
      setIsSectionInView(true);
      return;
    }

    const preloadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadVideos(true);
          preloadObserver.disconnect();
        }
      },
      { rootMargin: '320px 0px' }
    );
    preloadObserver.observe(el);

    const playObserver = new IntersectionObserver(
      (entries) => {
        setIsSectionInView(entries.some((entry) => entry.isIntersecting));
      },
      { rootMargin: '80px 0px', threshold: 0.05 }
    );
    playObserver.observe(el);

    return () => {
      preloadObserver.disconnect();
      playObserver.disconnect();
    };
  }, []);

  // Auto-open theater modal when Hero "Watch Official Film" is clicked
  useEffect(() => {
    if (!externalReelId) return;
    const idx = PROJECT_REELS.findIndex((r) => r.id === externalReelId);
    if (idx >= 0) {
      setShouldLoadVideos(true);
      setTheaterIndex(idx);
    }
    onClearExternalReel?.();
  }, [externalReelId, onClearExternalReel]);

  // Synchronize muted autoplay when visible, and pause cleanly when scrolled off-screen
  useEffect(() => {
    if (!shouldLoadVideos) return;
    for (const reel of PROJECT_REELS) {
      const el = videoRefs.current[reel.id];
      if (!el) continue;
      if (isSectionInView && theaterIndex === null && !userPausedMap[reel.id]) {
        el.muted = unmutedId !== reel.id;
        el.play().catch(() => {
          // Autoplay policy fallback handled gracefully via poster & manual play
        });
      } else {
        el.pause();
      }
    }
  }, [shouldLoadVideos, isSectionInView, theaterIndex, userPausedMap, unmutedId]);

  useEffect(() => {
    if (theaterIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTheaterIndex(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [theaterIndex]);

  const togglePlay = (id: string) => {
    const el = videoRefs.current[id];
    if (!el) return;
    if (el.paused) {
      setUserPausedMap((prev) => ({ ...prev, [id]: false }));
      el.play()
        .then(() => setPausedMap((prev) => ({ ...prev, [id]: false })))
        .catch(() => {});
    } else {
      setUserPausedMap((prev) => ({ ...prev, [id]: true }));
      el.pause();
      setPausedMap((prev) => ({ ...prev, [id]: true }));
    }
  };

  const toggleMute = (id: string) => {
    setUnmutedId((prev) => (prev === id ? null : id));
  };

  const activeTheaterReel = theaterIndex !== null ? PROJECT_REELS[theaterIndex] : null;

  return (
    <section
      id="films"
      ref={sectionRef}
      data-testid="cinematic-reels-section"
      className="scroll-mt-24 relative overflow-hidden border-t border-white/10 bg-[#151310] text-[#FDFBF7] py-12 sm:py-28"
    >
      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <RoyalSectionHeader
          theme="dark"
          eyebrow="Official Project Films · 4 Stories"
          title="Experience Mohak Garden City in motion."
          subtitle="All four official reels stream continuously in synchronized muted motion — tap any frame for full cinema audio or expand into theater view."
        />

        {/* Uniform 4-Column Equal-Size Live Autoplay Video Showcase */}
        <div
          data-testid="autoplay-reels-grid"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 items-stretch"
        >
          {PROJECT_REELS.map((reel, idx) => {
            const isMuted = unmutedId !== reel.id;
            const isPaused = Boolean(pausedMap[reel.id]);

            return (
              <GlassScrollReveal key={reel.id} delay={idx * 0.08} yOffset={24} className="flex">
                <article
                  data-testid={`reel-card-${reel.id}`}
                  className="group relative flex w-full flex-col overflow-hidden rounded-2xl glass-optical-rim border border-[#E4BA6C]/28 bg-[#18130F] shadow-[0_22px_54px_rgba(0,0,0,0.52)] hover:border-[#E4BA6C]/70 hover:-translate-y-0.5 transition-all duration-300"
                >
                {/* Identical 9:16 Portrait Video Viewport across all 4 cards */}
                <div className="relative w-full aspect-[9/16] overflow-hidden bg-black">
                  <video
                    ref={(node) => {
                      videoRefs.current[reel.id] = node;
                    }}
                    src={shouldLoadVideos ? reel.src : undefined}
                    poster={reel.poster}
                    autoPlay={shouldLoadVideos}
                    muted
                    loop
                    playsInline
                    preload={shouldLoadVideos ? 'metadata' : 'none'}
                    onPlay={() => setPausedMap((prev) => ({ ...prev, [reel.id]: false }))}
                    onPause={() => setPausedMap((prev) => ({ ...prev, [reel.id]: true }))}
                    onClick={() => togglePlay(reel.id)}
                    className="h-full w-full object-cover cursor-pointer transition-transform duration-700 group-hover:scale-[1.03]"
                  />

                  {/* Top & Bottom Luxury Contrast Scrims */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-16 sm:h-20 bg-gradient-to-b from-black/65 via-black/20 to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-32 sm:h-48 bg-gradient-to-t from-[#0B0907]/92 via-[#0B0907]/50 to-transparent"
                  />

                  {/* Top Minimal Index & Audio/Theater Affordances */}
                  <div className="absolute inset-x-2 top-2 sm:inset-x-2.5 sm:top-2.5 flex items-center justify-between gap-1.5">
                    <span className="text-[10px] sm:text-xs font-semibold tracking-[0.14em] sm:tracking-[0.18em] text-[#F3D9A0] tabular-nums">
                      {reel.index} · {reel.duration}
                    </span>

                    <div className="flex items-center gap-1 sm:gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleMute(reel.id)}
                        aria-label={isMuted ? `Unmute ${reel.title}` : `Mute ${reel.title}`}
                        className="inline-flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-white/20 bg-[#120F0C]/80 text-[#FAF7F2] hover:border-[#E4BA6C] hover:text-[#F6DCA3] transition-colors"
                      >
                        {isMuted ? (
                          <VolumeX className="w-3.5 h-3.5" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5 text-[#E4BA6C]" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setTheaterIndex(idx)}
                        aria-label={`Open ${reel.title} in full theater`}
                        className="inline-flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-white/20 bg-[#120F0C]/80 text-[#FAF7F2] hover:border-[#E4BA6C] hover:text-[#F6DCA3] transition-colors"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Subtle Bottom Editorial Caption + Play/Pause Control */}
                  <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-4 flex flex-col gap-1.5 sm:gap-2">
                    <div className="min-w-0">
                      <p className="hidden sm:block text-[10px] uppercase tracking-[0.1em] text-[#E6C07B] leading-snug">
                        {reel.subtitle}
                      </p>
                      <h3 className="font-display text-sm sm:text-xl font-semibold text-white leading-snug sm:mt-0.5">
                        {reel.title}
                      </h3>
                    </div>

                    <div className="hidden sm:flex items-center justify-between gap-2 pt-1 border-t border-white/15">
                      <button
                        type="button"
                        onClick={() => togglePlay(reel.id)}
                        aria-label={isPaused ? `Play ${reel.title}` : `Pause ${reel.title}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F3D9A0] hover:text-white transition-colors"
                      >
                        {isPaused ? (
                          <>
                            <Play className="w-3.5 h-3.5 fill-current" />
                            Play
                          </>
                        ) : (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            Autoplaying
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setTheaterIndex(idx)}
                        className="text-xs font-semibold text-[#E8DFD2] underline underline-offset-4 hover:text-[#F3D9A0] transition-colors whitespace-nowrap"
                      >
                        Theater
                      </button>
                    </div>
                  </div>
                </div>
                </article>
              </GlassScrollReveal>
            );
          })}
        </div>

        {/* Centered Royal Action Footer */}
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={onBookVisit}
            className="inline-flex items-center gap-2 min-h-[46px] rounded-xl border border-[#E4BA6C]/70 bg-[#E4BA6C] px-7 py-3 text-sm sm:text-base font-semibold tracking-wide text-[#14110E] hover:bg-[#F3D9A0] transition-colors shadow-[0_12px_32px_rgba(228,186,108,0.22)] whitespace-nowrap"
          >
            Schedule Private Site Walkthrough
          </button>
        </div>
      </div>

      {/* Fullscreen Vertical Cinema Theater Modal */}
      {activeTheaterReel && theaterIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeTheaterReel.title}
          data-testid="video-theater-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#090706]/94 p-4"
          onClick={() => setTheaterIndex(null)}
        >
          <div
            className="relative flex flex-col items-center w-full max-w-[440px] rounded-2xl border border-[#E4BA6C]/35 bg-[#16120E] p-3.5 sm:p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between gap-3 pb-3">
              <div className="min-w-0">
                <p className="text-xs tracking-[0.16em] text-[#E4BA6C] tabular-nums">
                  Reel {activeTheaterReel.index} · {activeTheaterReel.duration}
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-semibold text-white leading-snug">
                  {activeTheaterReel.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setTheaterIndex(null)}
                aria-label="Close video theater"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/20 text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="w-full max-h-[70vh] aspect-[9/16] rounded-xl overflow-hidden bg-black">
              <video
                key={`modal-${activeTheaterReel.id}`}
                src={activeTheaterReel.src}
                poster={activeTheaterReel.poster}
                controls
                autoPlay
                playsInline
                className="h-full w-full object-contain"
              />
            </div>

            <div className="w-full pt-3 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() =>
                  setTheaterIndex((theaterIndex - 1 + PROJECT_REELS.length) % PROJECT_REELS.length)
                }
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-sm font-medium text-[#E8DFD2] hover:border-[#E4BA6C] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>
              <button
                type="button"
                onClick={() => setTheaterIndex((theaterIndex + 1) % PROJECT_REELS.length)}
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-sm font-medium text-[#E8DFD2] hover:border-[#E4BA6C] transition-colors"
              >
                Next Reel
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
