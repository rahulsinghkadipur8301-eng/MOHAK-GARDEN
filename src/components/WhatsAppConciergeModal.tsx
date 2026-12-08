import { useEffect, useState } from 'react';
import { ArrowRight, Check, Copy, X } from 'lucide-react';
import type { ConfigType } from '../utils/propertyLogic';
import { WhatsAppIcon, buildWhatsAppHref } from './WhatsAppConnect';

interface WhatsAppConciergeModalProps {
  open: boolean;
  onClose: () => void;
  onRequestCallback: (config: ConfigType) => void;
}

export function WhatsAppConciergeModal({
  open,
  onClose,
  onRequestCallback,
}: WhatsAppConciergeModalProps) {
  const [selectedConfig, setSelectedConfig] = useState<ConfigType>('2 BHK');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const directHref = buildWhatsAppHref(selectedConfig);
  const preparedMessage = `Hello Mohak Garden City Team, I am interested in the ${selectedConfig} residence in Virar East. Please share the E-Block floor plan, Grand Launch price sheet, and site visit timings.`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(preparedMessage).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="whatsapp-concierge-title"
      data-testid="whatsapp-concierge-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C0B0A]/80 backdrop-blur-md p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-3xl glass-dark text-[#F8F5F0] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/12 px-5 py-4 bg-white/[0.04]">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366] text-white shrink-0">
              <WhatsAppIcon className="w-5 h-5" />
            </span>
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#E6CFA3] font-semibold">
                WhatsApp Concierge
              </p>
              <h3 id="whatsapp-concierge-title" className="font-display text-2xl font-medium text-white leading-tight">
                Connect on WhatsApp
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close WhatsApp concierge"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-[#E8DFD2] hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-sm text-[#D8CBB8] leading-relaxed">
            Select your preferred residence configuration to receive instant floor plans, Grand Launch cost sheets, and site tour slots directly on WhatsApp.
          </p>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E6C07B] mb-2">
              Preferred Residence
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(['1 BHK', '2 BHK', '3 BHK'] as const).map((cfg) => (
                <button
                  key={cfg}
                  type="button"
                  onClick={() => setSelectedConfig(cfg)}
                  className={`min-h-[42px] rounded-lg border text-sm font-semibold transition-colors ${
                    selectedConfig === cfg
                      ? 'border-[#E4BA6C] bg-[#E4BA6C] text-[#14110E]'
                      : 'border-white/15 bg-white/5 text-[#EFE6D8] hover:border-[#E4BA6C]/50'
                  }`}
                >
                  {cfg}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-white/12 bg-[#1D1813] p-3.5">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[11px] uppercase tracking-[0.16em] text-[#B6A793]">
                Prepared WhatsApp Message
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#E6C07B] hover:text-white transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="text-xs sm:text-sm text-[#E8DFD2] leading-relaxed italic">
              &ldquo;{preparedMessage}&rdquo;
            </p>
          </div>

          {directHref ? (
            <a
              href={directHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] rounded-xl bg-[#25D366] px-5 py-3 text-sm font-bold text-[#0C1910] hover:bg-[#2EE372] transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4" />
              Open WhatsApp Chat Now
              <ArrowRight className="w-4 h-4" />
            </a>
          ) : (
            <div className="space-y-2.5">
              <p className="text-xs text-[#CBBCA6] text-center">
                Direct WhatsApp desk number is being linked shortly — request an instant advisor ping on your WhatsApp right now:
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestCallback(selectedConfig);
                }}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] rounded-xl bg-[#25D366] px-5 py-3 text-sm font-bold text-[#0C1910] hover:bg-[#2EE372] transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
                Receive {selectedConfig} Details on WhatsApp
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
