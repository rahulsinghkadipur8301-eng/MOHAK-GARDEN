import { useEffect, useState } from 'react';
import { WHATSAPP_CONCIERGE_CONFIG } from '../data/propertyData';
import type { ConfigType } from '../utils/propertyLogic';

export function WhatsAppIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M16.002 2.667C8.64 2.667 2.667 8.64 2.667 16c0 2.353.615 4.651 1.784 6.678L2.667 29.333l6.835-1.792A13.285 13.285 0 0 0 16.002 29.333c7.362 0 13.331-5.973 13.331-13.333S23.364 2.667 16.002 2.667Zm0 24.427a11.045 11.045 0 0 1-5.635-1.542l-.404-.24-4.056 1.064 1.083-3.956-.263-.42A11.044 11.044 0 0 1 4.91 16c0-6.116 4.976-11.092 11.092-11.092 2.963 0 5.747 1.155 7.84 3.251A11.022 11.022 0 0 1 27.094 16c0 6.117-4.975 11.094-11.092 11.094Zm6.085-8.309c-.334-.167-1.974-.974-2.28-1.085-.306-.112-.528-.167-.751.167-.222.334-.862 1.085-1.057 1.307-.194.222-.389.25-.723.084-.334-.167-1.409-.519-2.683-1.656-.992-.884-1.662-1.976-1.856-2.31-.195-.334-.021-.514.146-.68.15-.15.334-.389.5-.584.167-.194.222-.334.334-.556.111-.222.055-.417-.028-.584-.083-.167-.75-1.807-1.029-2.474-.271-.651-.546-.563-.751-.573-.194-.01-.417-.012-.639-.012a1.225 1.225 0 0 0-.89.417c-.306.334-1.168 1.141-1.168 2.781s1.196 3.226 1.363 3.448c.167.222 2.353 3.592 5.701 5.037.796.344 1.418.549 1.903.703.8.254 1.528.218 2.104.132.642-.096 1.974-.807 2.252-1.586.278-.779.278-1.446.195-1.586-.084-.14-.306-.223-.64-.39Z" />
    </svg>
  );
}

export function buildWhatsAppHref(config?: ConfigType): string | null {
  const digits = WHATSAPP_CONCIERGE_CONFIG.phoneNumber.replace(/\D/g, '');
  if (!digits) return null;
  const text = config
    ? `Hello ${WHATSAPP_CONCIERGE_CONFIG.brandName} Team, I am interested in the ${config} residence in Virar East. Please share floor plans, pricing, and Grand Launch offers.`
    : WHATSAPP_CONCIERGE_CONFIG.defaultGreeting;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

interface WhatsAppFloatingButtonProps {
  onOpenConcierge: () => void;
}

export function WhatsAppFloatingButton({ onOpenConcierge }: WhatsAppFloatingButtonProps) {
  const [visible, setVisible] = useState(false);
  const directHref = buildWhatsAppHref();

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 420);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const visibilityClass = visible
    ? 'opacity-100 translate-y-0 pointer-events-auto'
    : 'opacity-0 translate-y-4 pointer-events-none';

  if (directHref) {
    return (
      <a
        href={directHref}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="whatsapp-floating-btn"
        aria-label="Connect on WhatsApp with Mohak Garden City"
        className={`hidden sm:inline-flex fixed bottom-6 right-6 z-40 items-center gap-2.5 rounded-full glass-dark pl-2.5 pr-5 py-2 text-xs font-medium tracking-wide text-[#F8F5F0] hover:border-[#E6CFA3]/60 hover:-translate-y-0.5 transition-all duration-300 whitespace-nowrap ${visibilityClass}`}
      >
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#25D366] text-white shadow-sm">
          <WhatsAppIcon className="w-4 h-4" />
        </span>
        Connect on WhatsApp
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onOpenConcierge}
      data-testid="whatsapp-floating-btn"
      aria-label="Connect on WhatsApp with Mohak Garden City"
      className={`hidden sm:inline-flex fixed bottom-6 right-6 z-40 items-center gap-2.5 rounded-full glass-dark pl-2.5 pr-5 py-2 text-xs font-medium tracking-wide text-[#F8F5F0] hover:border-[#E6CFA3]/60 hover:-translate-y-0.5 transition-all duration-300 whitespace-nowrap ${visibilityClass}`}
    >
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#25D366] text-white shadow-sm">
        <WhatsAppIcon className="w-4 h-4" />
      </span>
      Connect on WhatsApp
    </button>
  );
}
