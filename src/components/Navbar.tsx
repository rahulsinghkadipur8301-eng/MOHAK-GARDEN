import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ASSET_IMAGES } from '../data/propertyData';

interface NavbarProps {
  onOpenBooking: () => void;
}

const DESKTOP_NAV_LINKS = [
  { href: '#overview', label: 'Overview' },
  { href: '#masterplan-3d', label: '3D Masterplan' },
  { href: '#amenities', label: 'Amenities' },
  { href: '#configurations', label: 'Configurations' },
  { href: '#location', label: 'Location' },
  { href: '#films', label: 'Films' },
];

const MOBILE_NAV_LINKS = [
  { href: '#top', label: 'Home' },
  { href: '#overview', label: 'Overview' },
  { href: '#masterplan-3d', label: '3D Masterplan' },
  { href: '#amenities', label: 'Amenities' },
  { href: '#configurations', label: 'Configurations' },
  { href: '#location', label: 'Location' },
  { href: '#films', label: 'Project Films' },
  { href: '#enquire', label: 'Contact' },
];

export function Navbar({ onOpenBooking }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      data-testid="floating-glass-navbar"
      data-scrolled={scrolled ? 'true' : 'false'}
      className="fixed top-0 inset-x-0 z-40 px-3 sm:px-6 pt-2.5 sm:pt-3.5 pointer-events-none"
    >
      <div
        className={`pointer-events-auto mx-auto max-w-[1280px] rounded-2xl transition-all duration-300 ${
          scrolled
            ? 'bg-[#FAF7F2]/85 text-[#161412] border border-[#161412]/10 shadow-[0_14px_40px_rgba(16,14,12,0.10)] backdrop-blur-2xl'
            : 'bg-[#0F0D0B]/48 text-[#FDFBF7] border border-white/16 shadow-[0_14px_38px_rgba(0,0,0,0.24)] backdrop-blur-2xl'
        }`}
      >
        <div className="flex h-[58px] sm:h-[66px] items-center justify-between gap-4 lg:gap-6 px-3.5 sm:px-5">
          {/* Zone 1: Official Mohak Garden City Project Logo + Editorial Wordmark */}
          <a
            href="#top"
            aria-label="Mohak Garden City Home"
            data-testid="navbar-brand-logo"
            className="inline-flex items-center gap-2.5 sm:gap-3 whitespace-nowrap shrink-0 focus:outline-none group"
          >
            <span
              className={`inline-flex items-center justify-center rounded-xl px-2 py-1 transition-all duration-300 ${
                scrolled
                  ? 'bg-[#FAF6EE] border border-[#161412]/10 shadow-xs'
                  : 'bg-[#FAF6EE]/95 border border-[#E6CFA3]/50 shadow-[0_4px_16px_rgba(0,0,0,0.28)]'
              }`}
            >
              <img
                src={ASSET_IMAGES.officialLogo}
                alt="Mohak Garden City Official Logo"
                className="h-8 sm:h-9 w-auto object-contain mix-blend-multiply"
              />
            </span>
            <span className="hidden xl:inline-block h-5 w-px bg-current opacity-20" aria-hidden="true" />
            <span className="hidden xl:inline-block font-display text-lg font-semibold tracking-[0.04em] opacity-95 group-hover:opacity-100 transition-opacity">
              Mohak Garden City
            </span>
          </a>

          {/* Zone 2: 6 Concise Single-Line Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-6 font-sans text-[13px] font-medium tracking-wide"
          >
            {DESKTOP_NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 after:absolute after:left-0 after:bottom-0 after:h-[1px] after:w-0 after:bg-[#C9A96E] hover:after:w-full after:transition-all ${
                  scrolled
                    ? 'text-[#3F3A34] hover:text-[#161412]'
                    : 'text-[#EAE3D7] hover:text-white'
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Single Primary Enquiry Action (+ Mobile Menu Toggle) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenBooking}
              className={`hidden sm:inline-flex items-center justify-center rounded-xl px-5 py-2.5 font-sans text-xs font-semibold tracking-wide transition-all whitespace-nowrap shrink-0 ${
                scrolled
                  ? 'bg-[#161412] text-[#FDFBF7] hover:bg-[#2C2824]'
                  : 'bg-[#FDFBF7]/90 text-[#161412] hover:bg-white'
              }`}
            >
              Book Site Visit
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className={`inline-flex lg:hidden items-center justify-center h-10 w-10 rounded-xl border transition-colors ${
                scrolled
                  ? 'border-[#161412]/15 text-[#161412] hover:bg-[#161412]/5'
                  : 'border-white/20 text-[#FDFBF7] hover:bg-white/10'
              }`}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Glass Navigation Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile Navigation"
            className={`lg:hidden border-t px-4 py-4 rounded-b-2xl ${
              scrolled
                ? 'border-[#161412]/10 bg-[#FAF7F2]/96 text-[#161412]'
                : 'border-white/12 bg-[#14110E]/92 text-[#FDFBF7]'
            }`}
          >
            <div className="grid grid-cols-2 gap-1">
              {MOBILE_NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center min-h-[44px] rounded-xl px-3 font-sans text-sm font-medium transition-colors ${
                    scrolled
                      ? 'hover:bg-[#161412]/5 text-[#161412]'
                      : 'hover:bg-white/10 text-[#F4EFE6]'
                  }`}
                >
                  {link.label}
                </a>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenBooking();
              }}
              className={`mt-3 w-full min-h-[44px] rounded-xl px-4 py-2.5 font-sans text-sm font-semibold transition-colors ${
                scrolled
                  ? 'bg-[#161412] text-[#FDFBF7]'
                  : 'bg-[#E6CFA3] text-[#161412]'
              }`}
            >
              Book Site Visit
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}
