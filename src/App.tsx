import { Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Calendar,
  Download,
  ExternalLink,
  Mail,
  MapPin,
  PhoneCall,
  X,
} from 'lucide-react';
import { ASSET_IMAGES } from './data/propertyData';
import type { ConfigType, LeadRecord, LeadStatus, SiteVisitRecord } from './utils/propertyLogic';
import { Navbar } from './components/Navbar';
import { HeroShowcase } from './components/HeroShowcase';
import { ArchitecturalBackdrop } from './components/ArchitecturalBackdrop';
import {
  WhatsAppFloatingButton,
  WhatsAppIcon,
  buildWhatsAppHref,
} from './components/WhatsAppConnect';

// Code-split ALL below-the-fold sections & modals so initial page load only downloads Hero + Navbar
const OverviewStorySection = lazy(() =>
  import('./components/OverviewStorySection').then((m) => ({ default: m.OverviewStorySection }))
);
const Masterplan3DSection = lazy(() =>
  import('./components/Masterplan3DSection').then((m) => ({ default: m.Masterplan3DSection }))
);
const AmenitiesShowcase = lazy(() =>
  import('./components/AmenitiesShowcase').then((m) => ({ default: m.AmenitiesShowcase }))
);
const ResidencesAndEmi = lazy(() =>
  import('./components/ResidencesAndEmi').then((m) => ({ default: m.ResidencesAndEmi }))
);
const LocationAtlas = lazy(() =>
  import('./components/LocationAtlas').then((m) => ({ default: m.LocationAtlas }))
);
const CinematicReelsSection = lazy(() =>
  import('./components/CinematicReelsSection').then((m) => ({ default: m.CinematicReelsSection }))
);
const LeadCaptureSection = lazy(() =>
  import('./components/LeadCaptureSection').then((m) => ({ default: m.LeadCaptureSection }))
);
const SiteVisitModal = lazy(() =>
  import('./components/SiteVisitModal').then((m) => ({ default: m.SiteVisitModal }))
);
const AgentDeskDrawer = lazy(() =>
  import('./components/AgentDeskDrawer').then((m) => ({ default: m.AgentDeskDrawer }))
);
const WhatsAppConciergeModal = lazy(() =>
  import('./components/WhatsAppConciergeModal').then((m) => ({
    default: m.WhatsAppConciergeModal,
  }))
);

function SectionPlaceholder({
  id,
  dark = false,
  minHeight = 'min-h-[420px]',
}: {
  id: string;
  dark?: boolean;
  minHeight?: string;
}) {
  return (
    <section
      id={id}
      aria-busy="true"
      className={`scroll-mt-24 ${minHeight} ${dark ? 'bg-[#0D0C0A]' : 'bg-[#F8F5F0]'}`}
    />
  );
}

/**
 * Truly defers downloading and mounting heavy below-the-fold JS chunks until
 * the user scrolls within `rootMargin` OR clicks a navigation link targeting `id`.
 */
function DeferredSection({
  id,
  dark = false,
  minHeight = 'min-h-[600px]',
  forceMount = false,
  rootMargin = '420px 0px',
  children,
}: {
  id: string;
  dark?: boolean;
  minHeight?: string;
  forceMount?: boolean;
  rootMargin?: string;
  children: ReactNode;
}) {
  const holderRef = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(() => {
    if (forceMount) return true;
    if (typeof window !== 'undefined' && window.location.hash === `#${id}`) return true;
    return false;
  });

  useEffect(() => {
    if (forceMount) {
      setMounted(true);
    }
  }, [forceMount]);

  useEffect(() => {
    if (mounted) return;
    const onHash = () => {
      if (window.location.hash === `#${id}`) {
        setMounted(true);
      }
    };
    window.addEventListener('hashchange', onHash);

    const el = holderRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setMounted(true);
      return () => window.removeEventListener('hashchange', onHash);
    }

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setMounted(true);
          obs.disconnect();
        }
      },
      { rootMargin, threshold: 0.01 }
    );
    obs.observe(el);

    return () => {
      obs.disconnect();
      window.removeEventListener('hashchange', onHash);
    };
  }, [id, mounted, rootMargin]);

  if (!mounted) {
    return (
      <div ref={holderRef} className="section-defer">
        <SectionPlaceholder id={id} dark={dark} minHeight={minHeight} />
      </div>
    );
  }

  return (
    <div className="section-defer">
      <Suspense fallback={<SectionPlaceholder id={id} dark={dark} minHeight={minHeight} />}>
        {children}
      </Suspense>
    </div>
  );
}

export default function App() {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingConfig, setBookingConfig] = useState<ConfigType>('2 BHK');
  const [bookingContext, setBookingContext] = useState<string>(
    'Mohak Garden City Experience Lounge'
  );

  const [leadConfig, setLeadConfig] = useState<ConfigType>('2 BHK');
  const [leadSource, setLeadSource] = useState<string>('Website Lead Capture');

  const [floorPlanPdfOpen, setFloorPlanPdfOpen] = useState(false);
  const [externalReelId, setExternalReelId] = useState<string | null>(null);
  const [whatsappOpen, setWhatsappOpen] = useState(false);
  const [forcedSections, setForcedSections] = useState<Record<string, boolean>>({});

  const [agentDeskOpen, setAgentDeskOpen] = useState(false);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [bookings, setBookings] = useState<SiteVisitRecord[]>([]);
  const [streamConnected, setStreamConnected] = useState(false);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  // Immediately mount target DeferredSection when any in-page #anchor link is clicked
  useEffect(() => {
    const onDocumentClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const hash = anchor.getAttribute('href')?.slice(1);
      if (!hash || hash === 'top') return;
      setForcedSections((prev) => (prev[hash] ? prev : { ...prev, [hash]: true }));
    };
    document.addEventListener('click', onDocumentClick, { capture: true });
    return () => document.removeEventListener('click', onDocumentClick, { capture: true });
  }, []);

  // Top-level listener for Google Maps Platform Demo Key quota events
  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  // Defer Express SSE Lead Desk connection until browser is idle (or Agent Desk opens)
  // so ZERO network calls compete with initial Hero paint on Vercel
  useEffect(() => {
    let active = true;
    let es: EventSource | null = null;
    let timerId = 0;

    const connectLeadStream = () => {
      fetch('/api/leads')
        .then(async (res) => {
          if (!res.ok) return null;
          const ct = res.headers.get('content-type') || '';
          if (!ct.includes('application/json')) return null;
          return await res.json();
        })
        .then((data) => {
          if (!active || !data) return;
          setLeads(data.leads ?? []);
          setBookings(data.bookings ?? []);

          if (typeof EventSource === 'undefined') return;
          es = new EventSource('/api/leads/stream');
          es.addEventListener('open', () => {
            if (active) setStreamConnected(true);
          });
          es.addEventListener('snapshot', (event) => {
            try {
              const snap = JSON.parse(event.data);
              if (active) {
                setLeads(snap.leads ?? []);
                setBookings(snap.bookings ?? []);
                setStreamConnected(true);
              }
            } catch {
              // Ignore malformed frame
            }
          });
          es.addEventListener('lead_created', (event) => {
            try {
              const lead: LeadRecord = JSON.parse(event.data);
              setLeads((prev) => [lead, ...prev.filter((l) => l.id !== lead.id)]);
            } catch {
              // Ignore
            }
          });
          es.addEventListener('lead_updated', (event) => {
            try {
              const updated: LeadRecord = JSON.parse(event.data);
              setLeads((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
            } catch {
              // Ignore
            }
          });
          es.addEventListener('booking_created', (event) => {
            try {
              const { booking, lead }: { booking: SiteVisitRecord; lead: LeadRecord } = JSON.parse(
                event.data
              );
              setBookings((prev) => [booking, ...prev.filter((b) => b.id !== booking.id)]);
              setLeads((prev) => [lead, ...prev.filter((l) => l.id !== lead.id)]);
            } catch {
              // Ignore
            }
          });
          es.onerror = () => {
            if (active) setStreamConnected(false);
          };
        })
        .catch(() => {
          // Static hosting (e.g. Vercel): silently skip SSE stream
        });
    };

    if (agentDeskOpen) {
      connectLeadStream();
    } else {
      timerId = window.setTimeout(connectLeadStream, 2600);
    }

    return () => {
      active = false;
      if (timerId) window.clearTimeout(timerId);
      es?.close();
    };
  }, [agentDeskOpen]);

  // Escape handler for official E-Block PDF modal
  useEffect(() => {
    if (!floorPlanPdfOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFloorPlanPdfOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [floorPlanPdfOpen]);

  const openBookingFlow = (
    config: ConfigType = '2 BHK',
    context = 'Mohak Garden City Experience Lounge'
  ) => {
    setBookingConfig(config);
    setBookingContext(context);
    setBookingOpen(true);
  };

  const scrollToEnquiry = (config: ConfigType, source: string) => {
    setLeadConfig(config);
    setLeadSource(source);
    setForcedSections((prev) => (prev.enquire ? prev : { ...prev, enquire: true }));
    window.requestAnimationFrame(() => {
      document.getElementById('enquire')?.scrollIntoView({ behavior: 'smooth' });
    });
  };

  const handleWatchFilm = (reelId?: string) => {
    setForcedSections((prev) => (prev.films ? prev : { ...prev, films: true }));
    setExternalReelId(reelId ?? 'township-walkthrough');
  };

  const handleUpdateLeadStatus = async (id: string, status: LeadStatus) => {
    try {
      const res = await fetch(`/api/leads/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('application/json')) {
        const data = await res.json();
        setLeads((prev) => prev.map((l) => (l.id === id ? data.lead : l)));
        return;
      }
    } catch {
      // Static fallback update
    }
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
  };

  return (
    <div id="top" className="relative min-h-screen bg-[#F8F5F0] text-[#161412] pb-16 sm:pb-0">
      <ArchitecturalBackdrop />

      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* FLOATING TRANSLUCENT GLASS NAVIGATION */}
      <Navbar onOpenBooking={() => openBookingFlow('2 BHK')} />

      <main className="relative z-10">
        {/* 1. CINEMATIC FULL-SCREEN HERO — ACTUAL MOHAK GARDEN CITY SKYLINE */}
        <HeroShowcase
          onBookVisit={(cfg, ctx) => openBookingFlow(cfg ?? '2 BHK', ctx)}
          onOpenFloorPlanPdf={() => setFloorPlanPdfOpen(true)}
          onWatchFilm={handleWatchFilm}
          onOpenWhatsApp={() => setWhatsappOpen(true)}
        />

        {/* 2. APPLE-STYLE STICKY SCROLL PROJECT OVERVIEW & VERIFIED GLASS STATS */}
        <DeferredSection
          id="overview"
          minHeight="min-h-[680px]"
          rootMargin="0px 0px"
          forceMount={Boolean(forcedSections.overview)}
        >
          <OverviewStorySection
            onBookVisit={() => openBookingFlow('2 BHK', 'Township Overview Tour')}
          />
        </DeferredSection>

        {/* 3. DEDICATED INTERACTIVE 3D MASTERPLAN — 7 ICONIC 22-STOREY TOWERS */}
        <DeferredSection
          id="masterplan-3d"
          dark
          minHeight="min-h-[680px]"
          rootMargin="360px 0px"
          forceMount={Boolean(forcedSections['masterplan-3d'])}
        >
          <Masterplan3DSection
            onBookTower={(towerName) =>
              openBookingFlow(
                towerName.includes('Tower G')
                  ? '3 BHK'
                  : towerName.includes('Tower A')
                    ? '1 BHK'
                    : '2 BHK',
                `Priority Tower Enquiry · ${towerName}`
              )
            }
            onOpenFloorPlanPdf={() => setFloorPlanPdfOpen(true)}
          />
        </DeferredSection>

        {/* 4. LIFESTYLE & AMENITIES — FROSTED GLASS OVER ACTUAL TOWNSHIP RENDERS */}
        <DeferredSection
          id="amenities"
          minHeight="min-h-[640px]"
          rootMargin="360px 0px"
          forceMount={Boolean(forcedSections.amenities)}
        >
          <AmenitiesShowcase
            onTourClubhouse={(zoneName) =>
              openBookingFlow('2 BHK', `Township & ${zoneName} Tour`)
            }
          />
        </DeferredSection>

        {/* 5. RESIDENTIAL CONFIGURATIONS, OFFICIAL E-BLOCK PLANS & EMI ESTIMATOR */}
        <DeferredSection
          id="configurations"
          minHeight="min-h-[680px]"
          rootMargin="360px 0px"
          forceMount={Boolean(forcedSections.configurations)}
        >
          <ResidencesAndEmi
            onBookPlan={(cfg) => openBookingFlow(cfg, `${cfg} Grand Launch Site Visit`)}
            onEnquirePlan={(cfg) => scrollToEnquiry(cfg, `${cfg} Grand Launch Cost Sheet Enquiry`)}
            onOpenFloorPlanPdf={() => setFloorPlanPdfOpen(true)}
          />
        </DeferredSection>

        {/* 6. LOCATION & CONNECTIVITY — LIVE GOOGLE MAPS AT EXACT VIRAR EAST SITE PIN */}
        <DeferredSection
          id="location"
          minHeight="min-h-[640px]"
          rootMargin="380px 0px"
          forceMount={Boolean(forcedSections.location)}
        >
          <LocationAtlas />
        </DeferredSection>

        {/* 7. OFFICIAL PROJECT FILMS & SITE REELS (4 EQUAL MUTED AUTOPLAY REELS) */}
        <DeferredSection
          id="films"
          dark
          minHeight="min-h-[580px]"
          rootMargin="360px 0px"
          forceMount={Boolean(forcedSections.films || externalReelId)}
        >
          <CinematicReelsSection
            onBookVisit={() => openBookingFlow('2 BHK', 'Live Site Walkthrough From Project Film')}
            externalReelId={externalReelId}
            onClearExternalReel={() => setExternalReelId(null)}
          />
        </DeferredSection>

        {/* 8. FROSTED GLASS ENQUIRY & CONVERSION EXPERIENCE */}
        <DeferredSection
          id="enquire"
          dark
          minHeight="min-h-[580px]"
          rootMargin="360px 0px"
          forceMount={Boolean(forcedSections.enquire)}
        >
          <LeadCaptureSection
            preselectedConfig={leadConfig}
            leadSource={leadSource}
            onLeadSubmitted={(lead) =>
              setLeads((prev) => [lead, ...prev.filter((l) => l.id !== lead.id)])
            }
            onOpenAgentDesk={() => setAgentDeskOpen(true)}
            onOpenWhatsApp={() => setWhatsappOpen(true)}
            liveLeadCount={leads.length}
          />
        </DeferredSection>
      </main>

      {/* QUIET ARCHITECTURAL MAHARERA FOOTER */}
      <footer className="relative z-10 border-t border-[#161412]/10 bg-[#EFEAE1] text-[#2C2824] py-10 sm:py-14">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-[#161412]/10">
            <div className="lg:col-span-5">
              <img
                src={ASSET_IMAGES.officialLogo}
                alt="Mohak Garden City"
                loading="lazy"
                decoding="async"
                className="h-12 w-auto object-contain mix-blend-multiply"
              />
              <p className="mt-3 font-display italic text-xl text-[#4A433B]">
                A New Perspective on Living · Virar East, Maharashtra.
              </p>
              <div className="mt-5 space-y-2 font-sans text-xs text-[#4A433B]">
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#8E6E42] shrink-0 mt-0.5" />
                  <span>
                    S. No. 338/B, H. No. 2/3, Mohak Garden City, Off Virar East, Next to D-Mart, Virar–Nalasopara Link Road, Virar (East), Tal. Vasai, Dist. Palghar – 401305.
                  </span>
                </p>
                <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <a
                    href="tel:+919119466611"
                    className="inline-flex items-center gap-1.5 font-mono hover:text-[#161412]"
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-[#8E6E42]" />
                    +91 91194 66611
                  </a>
                  <a
                    href="tel:+919119466622"
                    className="inline-flex items-center gap-1.5 font-mono hover:text-[#161412]"
                  >
                    +91 91194 66622
                  </a>
                  <a
                    href="mailto:info@mohak.co.in"
                    className="inline-flex items-center gap-1.5 hover:text-[#161412]"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#8E6E42]" />
                    info@mohak.co.in
                  </a>
                </p>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col justify-between">
              <div>
                <p className="font-sans text-xs font-semibold tracking-wider text-[#6E655B]">
                  MahaRERA Registration
                </p>
                <p className="font-mono text-xl font-semibold text-[#161412] mt-1">
                  PR1240002600967
                </p>
                <p className="font-sans text-xs text-[#524B43] mt-2 leading-relaxed">
                  Project details are officially available on{' '}
                  <a
                    href="https://maharera.maharashtra.gov.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2 hover:text-[#161412]"
                  >
                    maharera.maharashtra.gov.in
                  </a>
                  .
                </p>
              </div>
            </div>

            <div className="lg:col-span-3 flex flex-col items-start lg:items-end justify-between gap-4">
              <div className="flex flex-wrap lg:justify-end gap-x-5 gap-y-2.5 font-sans text-xs font-medium text-[#4A433B]">
                <a href="#overview" className="hover:text-[#161412]">Overview</a>
                <a href="#masterplan-3d" className="hover:text-[#161412]">3D Masterplan</a>
                <a href="#amenities" className="hover:text-[#161412]">Amenities</a>
                <a href="#configurations" className="hover:text-[#161412]">Configurations</a>
                <a href="#location" className="hover:text-[#161412]">Location</a>
                <a href="#films" className="hover:text-[#161412]">Project Films</a>
                <a href="#enquire" className="hover:text-[#161412]">Enquire</a>
                <button
                  type="button"
                  onClick={() => setAgentDeskOpen(true)}
                  className="underline underline-offset-4 hover:text-[#161412]"
                >
                  Sales Agent Desk
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 font-sans text-[11px] text-[#5E574F] leading-relaxed space-y-2">
            <p>
              Disclaimer: Mohak Garden City is registered under MahaRERA Registration No. PR1240002600967. Architectural visuals, renders, E-Block furniture layouts, and landscape depictions are indicative representations subject to approved plans and the agreement for sale. Prices and configurations are subject to terms and availability.
            </p>
            <p className="text-[#3F3A34]">© 2026 Mohak Group · Mohak Garden City. All Rights Reserved.</p>
          </div>
        </div>
      </footer>

      {/* FLOATING GLASS WHATSAPP CONNECT BUTTON (DESKTOP) */}
      <WhatsAppFloatingButton onOpenConcierge={() => setWhatsappOpen(true)} />

      {/* COMPACT MOBILE GLASS ACTION BAR */}
      <div className="fixed inset-x-0 bottom-0 z-30 sm:hidden border-t border-white/12 bg-[#12100E]/88 backdrop-blur-xl px-2.5 py-1.5 shadow-[0_-8px_24px_rgba(0,0,0,0.28)]">
        <div className="grid grid-cols-3 gap-1.5">
          {buildWhatsAppHref() ? (
            <a
              href={buildWhatsAppHref()!}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="mobile-whatsapp-btn"
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl bg-[#25D366] font-sans text-xs font-semibold text-[#0B170F] whitespace-nowrap"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              WhatsApp
            </a>
          ) : (
            <button
              type="button"
              onClick={() => setWhatsappOpen(true)}
              data-testid="mobile-whatsapp-btn"
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl bg-[#25D366] font-sans text-xs font-semibold text-[#0B170F] whitespace-nowrap"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              WhatsApp
            </button>
          )}
          <a
            href="tel:+919119466633"
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl border border-white/20 font-sans text-xs font-medium text-[#FDFBF7] whitespace-nowrap"
          >
            <PhoneCall className="w-3.5 h-3.5 text-[#E6CFA3] shrink-0" />
            Call
          </a>
          <button
            type="button"
            onClick={() => openBookingFlow('2 BHK')}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl bg-[#E6CFA3] font-sans text-xs font-semibold text-[#161412] whitespace-nowrap"
          >
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            Book Visit
          </button>
        </div>
      </div>

      {/* OFFICIAL E-BLOCK TYPICAL FLOOR PLAN PDF MODAL */}
      {floorPlanPdfOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="floorplan-pdf-title"
          data-testid="floorplan-pdf-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0C0A]/85 backdrop-blur-xl p-3 sm:p-6"
          onClick={() => setFloorPlanPdfOpen(false)}
        >
          <div
            className="relative flex flex-col w-full max-w-5xl h-[86vh] rounded-3xl border border-white/15 bg-[#FAF7F2] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DDD1] bg-white px-5 py-4">
              <div>
                <p className="font-mono text-xs font-semibold tracking-wider text-[#8E6E42]">
                  MahaRERA PR1240002600967 · Official Architectural Plan
                </p>
                <h2
                  id="floorplan-pdf-title"
                  className="font-display text-2xl font-medium text-[#161412]"
                >
                  E-Block Typical Floor Plan &amp; Furniture Layout
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={ASSET_IMAGES.floorPlanPdf}
                  download="Mohak_Garden_City_E_Block_Floor_Plan.pdf"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#161412] px-3.5 py-2 font-sans text-xs font-semibold text-[#FDFBF7] hover:bg-[#2E2A26] transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download PDF
                </a>
                <a
                  href={ASSET_IMAGES.floorPlanPdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#161412]/15 px-3 py-2 font-sans text-xs font-semibold text-[#161412] hover:bg-[#EFEAE1] transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  New Tab
                </a>
                <button
                  type="button"
                  onClick={() => setFloorPlanPdfOpen(false)}
                  aria-label="Close E-Block Floor Plan Viewer"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#161412]/15 text-[#161412] hover:bg-[#EFEAE1] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-[#262320]">
              <iframe
                src={ASSET_IMAGES.floorPlanPdf}
                title="Mohak Garden City E-Block Typical Floor Plan PDF"
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </div>
      )}

      {/* SEAMLESS SITE VISIT BOOKING MODAL (code-split, loaded on demand) */}
      {bookingOpen && (
        <Suspense fallback={null}>
          <SiteVisitModal
            open={bookingOpen}
            initialConfig={bookingConfig}
            contextLabel={bookingContext}
            onClose={() => setBookingOpen(false)}
            onBookingConfirmed={(booking, lead) => {
              setBookings((prev) => [booking, ...prev.filter((b) => b.id !== booking.id)]);
              setLeads((prev) => [lead, ...prev.filter((l) => l.id !== lead.id)]);
            }}
          />
        </Suspense>
      )}

      {/* REAL-TIME AGENT LEAD DESK DRAWER (code-split, loaded on demand) */}
      {agentDeskOpen && (
        <Suspense fallback={null}>
          <AgentDeskDrawer
            open={agentDeskOpen}
            leads={leads}
            bookings={bookings}
            connected={streamConnected}
            onClose={() => setAgentDeskOpen(false)}
            onUpdateLeadStatus={handleUpdateLeadStatus}
          />
        </Suspense>
      )}

      {/* WHATSAPP CONCIERGE MODAL (code-split, loaded on demand) */}
      {whatsappOpen && (
        <Suspense fallback={null}>
          <WhatsAppConciergeModal
            open={whatsappOpen}
            onClose={() => setWhatsappOpen(false)}
            onRequestCallback={(cfg) => scrollToEnquiry(cfg, `WhatsApp Concierge · ${cfg}`)}
          />
        </Suspense>
      )}
    </div>
  );
}
