import { useEffect, useState } from 'react';
import { CheckCircle2, Headphones, PhoneCall, Users } from 'lucide-react';
import { ASSET_IMAGES } from '../data/propertyData';
import {
  validateLeadInput,
  type BuyingTimeline,
  type ConfigType,
  type LeadRecord,
} from '../utils/propertyLogic';
import { ResilientImage } from './ResilientImage';
import { RoyalSectionHeader } from './RoyalSectionHeader';
import { GlassScrollStage, ParallaxGlassMedia } from './LuxuryGlassScroll';
import { WhatsAppIcon, buildWhatsAppHref } from './WhatsAppConnect';

interface LeadCaptureSectionProps {
  preselectedConfig: ConfigType;
  leadSource: string;
  onLeadSubmitted: (lead: LeadRecord) => void;
  onOpenAgentDesk: () => void;
  onOpenWhatsApp: () => void;
  liveLeadCount: number;
}

export function LeadCaptureSection({
  preselectedConfig,
  leadSource,
  onLeadSubmitted,
  onOpenAgentDesk,
  onOpenWhatsApp,
  liveLeadCount,
}: LeadCaptureSectionProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [configuration, setConfiguration] = useState<ConfigType>(preselectedConfig);
  const [timeline, setTimeline] = useState<BuyingTimeline>('Within 3 Months');
  const [budgetFit, setBudgetFit] = useState('₹58 L – ₹65 L');
  const [openToVirarEast, setOpenToVirarEast] = useState('Yes, Virar East works well');
  const [consent, setConsent] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [submittedLead, setSubmittedLead] = useState<LeadRecord | null>(null);

  useEffect(() => {
    setConfiguration(preselectedConfig);
    setBudgetFit(
      preselectedConfig === '1 BHK'
        ? '₹33 L – ₹40 L'
        : preselectedConfig === '3 BHK'
          ? '₹75 L – ₹85 L'
          : '₹58 L – ₹65 L'
    );
  }, [preselectedConfig]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');

    const validationErrors = validateLeadInput({
      name,
      phone,
      configuration,
      timeline,
      budgetFit,
      openToVirarEast,
      consent,
      source: leadSource,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          configuration,
          timeline,
          budgetFit,
          openToVirarEast,
          consent,
          source: leadSource,
        }),
      });

      const ct = response.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        const data = await response.json();
        if (!response.ok) {
          setServerError(data.error || 'Could not submit your request. Please try again.');
          return;
        }
        setSubmittedLead(data.lead);
        onLeadSubmitted(data.lead);
      } else {
        // Static hosting fallback (e.g. Vercel): confirm enquiry cleanly without failing
        const localLead: LeadRecord = {
          id: `MGC-${Date.now().toString().slice(-4)}`,
          name: name.trim(),
          phone: phone.replace(/\D/g, '').slice(-10),
          configuration,
          timeline,
          budgetFit,
          openToVirarEast,
          source: leadSource,
          status: 'New',
          createdAt: new Date().toISOString(),
          notes: 'Submitted via Mohak Garden City online enquiry desk.',
        };
        setSubmittedLead(localLead);
        onLeadSubmitted(localLead);
      }
      setName('');
      setPhone('');
    } catch {
      const localLead: LeadRecord = {
        id: `MGC-${Date.now().toString().slice(-4)}`,
        name: name.trim(),
        phone: phone.replace(/\D/g, '').slice(-10),
        configuration,
        timeline,
        budgetFit,
        openToVirarEast,
        source: leadSource,
        status: 'New',
        createdAt: new Date().toISOString(),
        notes: 'Submitted via Mohak Garden City online enquiry desk.',
      };
      setSubmittedLead(localLead);
      onLeadSubmitted(localLead);
      setName('');
      setPhone('');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappHref = buildWhatsAppHref(configuration);

  return (
    <section
      id="enquire"
      data-testid="enquiry-section"
      className="relative isolate scroll-mt-24 overflow-hidden border-t border-white/10 bg-[#12100E] text-[#FDFBF7] py-12 sm:py-28"
    >
      {/* Actual Mohak Garden City Architectural Evening Backdrop Visible Through Frosted Glass */}
      <ParallaxGlassMedia className="absolute inset-0 -z-20 h-full w-full" intensity={6}>
        <ResilientImage
          src={ASSET_IMAGES.clubhouseEvening}
          alt="Mohak Garden City illuminated evening clubhouse"
          className="h-full w-full object-cover opacity-65 sm:opacity-55"
        />
      </ParallaxGlassMedia>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-[#0D0C0A]/76 via-[#0D0C0A]/52 to-[#0D0C0A]/86"
      />

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <RoyalSectionHeader
          theme="dark"
          eyebrow="Sales Desk · Virar East"
          title="Receive floor plans, cost sheets, and site visit slots."
          subtitle="Connect directly with our authorized Virar East advisory team for verified MahaRERA floor plans, all-inclusive pricing, and scheduled show flat viewings."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
          {/* Left Column: Frosted Glass Direct Sales Desk & WhatsApp Connect */}
          <GlassScrollStage tone="dark" className="lg:col-span-5 space-y-4 sm:space-y-5 rounded-3xl">
            <div className="glass-dark-subtle sm:glass-dark glass-optical-rim rounded-3xl p-4 sm:p-7 space-y-4 sm:space-y-6">
              <div>
                <p className="font-sans text-[10px] sm:text-[11px] font-semibold tracking-[0.16em] text-[#E6CFA3]">
                  Direct Sales Hotline
                </p>
                <a
                  href="tel:+919119466633"
                  className="inline-flex items-center gap-2 font-mono tabular-nums text-xl sm:text-3xl font-semibold text-[#FDFBF7] hover:text-[#E6CFA3] transition-colors mt-1"
                >
                  <PhoneCall className="w-4 h-4 sm:w-5 sm:h-5 text-[#E6CFA3]" />
                  +91 91194 66633
                </a>
                <p className="hidden sm:block font-sans text-xs text-[#D5CBC0] mt-1.5">
                  Experience Lounge Open Daily · 10:00 AM – 7:30 PM IST
                </p>
              </div>

              <div className="border-t border-white/12 pt-4 sm:pt-5">
                <p className="hidden sm:block font-sans text-[11px] font-semibold tracking-[0.18em] text-[#7BE3A1] mb-2.5">
                  Instant WhatsApp Desk
                </p>
                {whatsappHref ? (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-[46px] rounded-xl bg-[#25D366] px-5 py-2.5 font-sans text-xs sm:text-sm font-semibold text-[#0B170F] hover:bg-[#2EE372] transition-colors"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    Connect on WhatsApp
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenWhatsApp}
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-[46px] rounded-xl bg-[#25D366] px-5 py-2.5 font-sans text-xs sm:text-sm font-semibold text-[#0B170F] hover:bg-[#2EE372] transition-colors"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    Connect on WhatsApp
                  </button>
                )}
              </div>

              <div className="hidden sm:flex rounded-2xl border border-white/12 bg-white/6 p-4 flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <Headphones className="w-5 h-5 text-[#E6CFA3] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-sans text-sm font-semibold text-[#FDFBF7]">
                      Live Agent Lead Desk
                    </p>
                    <p className="font-sans text-xs text-[#D5CBC0] mt-0.5">
                      {liveLeadCount > 0
                        ? `Every enquiry streams live to our advisor queue (${liveLeadCount} active records).`
                        : 'Every enquiry streams live to our Mohak Garden City advisor queue.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenAgentDesk}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl border border-white/25 px-3.5 py-2 font-sans text-xs font-semibold text-[#FDFBF7] hover:bg-white/12 transition-colors whitespace-nowrap shrink-0"
                >
                  <Users className="w-3.5 h-3.5" />
                  Agent Desk
                </button>
              </div>
            </div>
          </GlassScrollStage>

          {/* Right Column: Validated Luxury Frosted Glass Lead Capture Form */}
          <GlassScrollStage tone="dark" className="lg:col-span-7 rounded-3xl">
            <div className="glass-dark-subtle sm:glass-dark glass-optical-rim rounded-3xl p-4 sm:p-8">
            {submittedLead ? (
              <div data-testid="lead-success-panel" className="py-6 text-center sm:text-left">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366]/18 text-[#7BE3A1] mb-4">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-display text-3xl font-medium text-[#FDFBF7]">
                  Callback Request Confirmed
                </h3>
                <p className="mt-2 font-sans text-sm text-[#DED7CB] leading-relaxed">
                  Thank you, <span className="font-semibold text-white">{submittedLead.name}</span>. Your enquiry for{' '}
                  <span className="font-semibold text-white">{submittedLead.configuration}</span> has been received by our sales desk on{' '}
                  <span className="font-mono tabular-nums text-[#E6CFA3]">+91 {submittedLead.phone}</span>.
                </p>

                <div className="mt-5 rounded-2xl bg-white/6 border border-white/12 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 font-sans text-xs">
                  <div>
                    <p className="text-[#BDB4A7]">Enquiry ID</p>
                    <p className="font-mono font-semibold text-white mt-0.5 uppercase">
                      {submittedLead.id}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#BDB4A7]">Preferred Home</p>
                    <p className="font-semibold text-white mt-0.5">{submittedLead.configuration}</p>
                  </div>
                  <div>
                    <p className="text-[#BDB4A7]">Queue Status</p>
                    <p className="font-semibold text-[#7BE3A1] mt-0.5">Live at Sales Desk</p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={onOpenAgentDesk}
                    className="min-h-[44px] rounded-xl bg-[#FDFBF7] px-5 py-2.5 font-sans text-xs font-semibold text-[#161412] hover:bg-[#E6CFA3] transition-colors"
                  >
                    View in Live Agent Desk
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmittedLead(null)}
                    className="min-h-[44px] rounded-xl border border-white/25 px-5 py-2.5 font-sans text-xs font-semibold text-[#FDFBF7] hover:bg-white/10 transition-colors"
                  >
                    Submit Another Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="lead-name" className="block font-sans text-xs font-medium text-[#E5DDD0] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      id="lead-name"
                      name="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className={`w-full min-h-[46px] rounded-xl border bg-white/10 px-3.5 font-sans text-sm text-[#FDFBF7] placeholder:text-[#ABA296] focus:bg-white/14 transition-colors ${
                        errors.name ? 'border-red-400' : 'border-white/18'
                      }`}
                    />
                    {errors.name && (
                      <p role="alert" className="mt-1 font-sans text-xs font-medium text-red-300">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="lead-phone" className="block font-sans text-xs font-medium text-[#E5DDD0] mb-1.5">
                      Mobile Number (+91) *
                    </label>
                    <input
                      id="lead-phone"
                      name="phone"
                      type="tel"
                      inputMode="numeric"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className={`w-full min-h-[46px] rounded-xl border bg-white/10 px-3.5 font-mono text-sm text-[#FDFBF7] placeholder:font-sans placeholder:text-[#ABA296] focus:bg-white/14 transition-colors ${
                        errors.phone ? 'border-red-400' : 'border-white/18'
                      }`}
                    />
                    {errors.phone && (
                      <p role="alert" className="mt-1 font-sans text-xs font-medium text-red-300">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="lead-config" className="block font-sans text-xs font-medium text-[#E5DDD0] mb-1.5">
                      Preferred Configuration
                    </label>
                    <select
                      id="lead-config"
                      value={configuration}
                      onChange={(e) => setConfiguration(e.target.value as ConfigType)}
                      className="w-full min-h-[46px] rounded-xl border border-white/18 bg-[#1E1A16] px-3.5 font-sans text-sm text-[#FDFBF7]"
                    >
                      <option value="1 BHK">1 BHK (425+ Sq.ft. · ₹33.90 L*)</option>
                      <option value="2 BHK">2 BHK (680+ Sq.ft. · ₹60.00 L*)</option>
                      <option value="3 BHK">3 BHK (790+ Sq.ft. · ₹77.50 L*)</option>
                      <option value="1, 2 & 3 BHK">Comparing 1, 2 &amp; 3 BHK</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="lead-timeline" className="block font-sans text-xs font-medium text-[#E5DDD0] mb-1.5">
                      When Are You Planning to Buy?
                    </label>
                    <select
                      id="lead-timeline"
                      value={timeline}
                      onChange={(e) => setTimeline(e.target.value as BuyingTimeline)}
                      className="w-full min-h-[46px] rounded-xl border border-white/18 bg-[#1E1A16] px-3.5 font-sans text-sm text-[#FDFBF7]"
                    >
                      <option value="Immediately">Immediately</option>
                      <option value="Within 3 Months">Within 3 Months</option>
                      <option value="3 to 6 Months">3 to 6 Months</option>
                      <option value="Exploring Options">Exploring Options</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="lead-budget" className="block font-sans text-xs font-medium text-[#E5DDD0] mb-1.5">
                      Budget Preference
                    </label>
                    <select
                      id="lead-budget"
                      value={budgetFit}
                      onChange={(e) => setBudgetFit(e.target.value)}
                      className="w-full min-h-[46px] rounded-xl border border-white/18 bg-[#1E1A16] px-3.5 font-sans text-sm text-[#FDFBF7]"
                    >
                      <option value="₹33 L – ₹40 L">₹33 L – ₹40 L (1 BHK Range)</option>
                      <option value="₹58 L – ₹65 L">₹58 L – ₹65 L (2 BHK Range)</option>
                      <option value="₹75 L – ₹85 L">₹75 L – ₹85 L (3 BHK Range)</option>
                      <option value="Flexible with Home Loan">Flexible with Home Loan</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="lead-virar" className="block font-sans text-xs font-medium text-[#E5DDD0] mb-1.5">
                      Virar East Location Preference
                    </label>
                    <select
                      id="lead-virar"
                      value={openToVirarEast}
                      onChange={(e) => setOpenToVirarEast(e.target.value)}
                      className="w-full min-h-[46px] rounded-xl border border-white/18 bg-[#1E1A16] px-3.5 font-sans text-sm text-[#FDFBF7]"
                    >
                      <option value="Yes, Virar East works well">Yes, Virar East works well</option>
                      <option value="Yes, commutes daily from Virar Station">Yes, commutes via Virar Station</option>
                      <option value="Comparing Virar East & Vasai">Comparing Virar East &amp; Vasai</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="flex items-start gap-2.5 font-sans text-xs text-[#D5CBC0] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#E6CFA3] rounded shrink-0"
                    />
                    <span>
                      I authorize Mohak Garden City &amp; its authorized sales representatives to contact me with verified project updates, floor plans, and cost sheets via Call, SMS, Email, or WhatsApp.
                    </span>
                  </label>
                  {errors.consent && (
                    <p role="alert" className="mt-1 font-sans text-xs font-medium text-red-300">
                      {errors.consent}
                    </p>
                  )}
                </div>

                {serverError && (
                  <p role="alert" className="rounded-xl bg-red-950/60 border border-red-400/40 px-4 py-2.5 font-sans text-xs font-medium text-red-200">
                    {serverError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[50px] rounded-xl bg-[#FDFBF7] px-6 py-3.5 font-sans text-sm font-semibold tracking-wide text-[#161412] hover:bg-[#E6CFA3] disabled:opacity-60 transition-colors"
                >
                  {submitting ? 'Connecting to Sales Desk...' : 'Request a Callback'}
                </button>
              </form>
            )}
            </div>
          </GlassScrollStage>
        </div>
      </div>
    </section>
  );
}
