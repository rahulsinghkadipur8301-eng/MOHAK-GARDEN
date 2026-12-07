import { useMemo, useState } from 'react';
import { ArrowRight, Calculator, Check, FileText, Maximize2 } from 'lucide-react';
import { ASSET_IMAGES, RESIDENCE_PLANS, SHOW_FLAT_ROOMS } from '../data/propertyData';
import {
  calculateHomeLoanEmi,
  formatIndianCurrency,
  formatLakhs,
} from '../utils/propertyLogic';
import { ResilientImage } from './ResilientImage';
import { RoyalSectionHeader } from './RoyalSectionHeader';
import { GlassScrollStage } from './LuxuryGlassScroll';

interface ResidencesAndEmiProps {
  onEnquirePlan: (config: '1 BHK' | '2 BHK' | '3 BHK') => void;
  onBookPlan: (config: '1 BHK' | '2 BHK' | '3 BHK') => void;
  onOpenFloorPlanPdf: () => void;
}

export function ResidencesAndEmi({
  onEnquirePlan,
  onBookPlan,
  onOpenFloorPlanPdf,
}: ResidencesAndEmiProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<'1bhk' | '2bhk' | '3bhk'>('2bhk');
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [interestRate, setInterestRate] = useState(8.5);
  const [tenureYears, setTenureYears] = useState(20);

  const selectedPlan = RESIDENCE_PLANS.find((p) => p.id === selectedPlanId) ?? RESIDENCE_PLANS[1];

  const emi = useMemo(
    () =>
      calculateHomeLoanEmi({
        basePriceLakhs: selectedPlan.basePriceLakhs,
        spotDiscountLakhs: selectedPlan.spotDiscountLakhs,
        downPaymentPercent: downPaymentPct,
        annualInterestRate: interestRate,
        tenureYears,
      }),
    [selectedPlan, downPaymentPct, interestRate, tenureYears]
  );

  const planRoomSpans = useMemo(
    () =>
      SHOW_FLAT_ROOMS.map((room) => ({
        label: room.label,
        span:
          selectedPlan.id === '1bhk'
            ? room.dimensions1Bhk
            : selectedPlan.id === '3bhk'
              ? room.dimensions3Bhk
              : room.dimensions2Bhk,
      })),
    [selectedPlan.id]
  );

  return (
    <section
      id="configurations"
      data-testid="configurations-section"
      className="scroll-mt-24 border-t border-[#161412]/8 bg-[#EFEAE1] py-12 sm:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <RoyalSectionHeader
          eyebrow="Configurations & Floor Plans"
          title="Thoughtfully proportioned 1, 2 & 3 BHK residences."
          subtitle="Verified usable areas, official E-Block room dimensions, and transparent Grand Launch pricing across Mohak Garden City’s 22-storey towers."
          className="mb-6 sm:mb-12"
        >
          {/* Interactive Configuration Tabs */}
          <div
            className="inline-flex items-center gap-1 rounded-2xl bg-[#FDFBF7] border border-[#161412]/10 p-1 sm:p-1.5 shadow-sm"
            role="tablist"
            aria-label="Select Residence Configuration"
          >
            {RESIDENCE_PLANS.map((plan) => {
              const active = plan.id === selectedPlanId;
              return (
                <button
                  key={plan.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedPlanId(plan.id)}
                  className={`min-h-[38px] sm:min-h-[42px] px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-xl font-sans text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                    active
                      ? 'bg-[#161412] text-[#FDFBF7] shadow-sm'
                      : 'text-[#524B43] hover:text-[#161412]'
                  }`}
                >
                  {plan.config}
                  <span className="hidden sm:inline"> · {plan.usableAreaLabel.replace(' Usable Sq.ft.', ' Sq.ft.')}</span>
                </button>
              );
            })}
          </div>
        </RoyalSectionHeader>

        {/* Active Configuration Deep Spotlight + Enlargeable Official Floor Plan Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 mb-7 sm:mb-10 items-stretch">
          {/* Left: Selected Configuration Editorial Dossier (7 cols) */}
          <GlassScrollStage tone="light" className="lg:col-span-7 rounded-3xl">
            <div className="h-full rounded-3xl glass-light-elevated glass-optical-rim p-4 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4 border-b border-[#161412]/10 pb-4 sm:pb-5">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] sm:text-xs font-semibold tracking-[0.12em] sm:tracking-[0.14em] text-[#8E6E42]">
                    {selectedPlan.usableAreaLabel}
                    <span className="hidden sm:inline"> · E-Block Plan</span>
                  </p>
                  <h3 className="mt-1 sm:mt-1.5 font-display text-2xl sm:text-4xl font-medium text-[#161412] leading-tight">
                    {selectedPlan.title}
                  </h3>
                  <p className="hidden sm:block mt-1 font-sans text-xs text-[#6E655B]">
                    {selectedPlan.balconies}{' '}
                    {selectedPlan.balconies === 1 ? 'Balcony' : 'Balconies'} ·{' '}
                    {selectedPlan.bathrooms} Bathrooms · 22-Storey Towers
                  </p>
                </div>

                <div className="text-left sm:text-right shrink-0">
                  <p className="font-sans text-[10px] sm:text-[11px] font-medium tracking-[0.12em] text-[#6E655B]">
                    Grand Launch Price
                  </p>
                  <p className="mt-0.5 font-mono tabular-nums text-2xl sm:text-3xl xl:text-4xl font-semibold text-[#161412] whitespace-nowrap">
                    ₹{selectedPlan.basePriceLakhs.toFixed(2)} Lakh*
                  </p>
                  <p className="hidden sm:block font-sans text-[11px] text-[#7A7167]">
                    onwards · taxes &amp; govt. charges as applicable
                  </p>
                </div>
              </div>

              <p className="hidden sm:block mt-5 font-sans text-base text-[#4A433B] leading-relaxed">
                {selectedPlan.tagline}
              </p>

              {/* Verified Room Dimensions Grid from Official E-Block Furniture Layout */}
              <div className="mt-4 sm:mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                {planRoomSpans.map((room) => (
                  <div
                    key={room.label}
                    className="rounded-2xl border border-[#161412]/8 bg-[#FDFBF7]/90 p-3 sm:p-3.5 flex flex-col justify-between"
                  >
                    <p className="font-sans text-[11px] text-[#6E655B] leading-snug">{room.label}</p>
                    <p className="mt-1 font-mono text-xs sm:text-sm font-semibold text-[#161412] tabular-nums">
                      {room.span}
                    </p>
                  </div>
                ))}
              </div>

              <ul className="mt-4 sm:mt-6 grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2.5 border-t border-[#161412]/8 pt-3.5 sm:pt-5">
                {selectedPlan.highlights.map((item, idx) => (
                  <li
                    key={item}
                    className={`${idx >= 2 ? 'hidden sm:flex' : 'flex'} items-start gap-2 font-sans text-xs sm:text-sm text-[#2C2824]`}
                  >
                    <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#8E6E42] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 sm:mt-7 pt-4 sm:pt-5 border-t border-[#161412]/10 flex flex-wrap gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => onBookPlan(selectedPlan.config)}
                className="inline-flex items-center justify-center gap-2 min-h-[42px] sm:min-h-[46px] rounded-xl bg-[#161412] px-4 sm:px-6 py-2 sm:py-2.5 font-sans text-xs sm:text-sm font-semibold text-[#FDFBF7] hover:bg-[#2E2A26] transition-colors whitespace-nowrap"
              >
                Book {selectedPlan.config} Visit
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onEnquirePlan(selectedPlan.config)}
                className="inline-flex items-center justify-center min-h-[42px] sm:min-h-[46px] rounded-xl border border-[#161412]/25 bg-[#FDFBF7] px-4 sm:px-5 py-2 sm:py-2.5 font-sans text-xs sm:text-sm font-semibold text-[#161412] hover:border-[#161412] transition-colors whitespace-nowrap"
              >
                Cost Sheet
              </button>
              <button
                type="button"
                onClick={onOpenFloorPlanPdf}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] sm:min-h-[46px] rounded-xl border border-[#8E6E42]/40 bg-[#FAF7F2] px-4 sm:px-5 py-2 sm:py-2.5 font-sans text-xs sm:text-sm font-semibold text-[#8E6E42] hover:bg-[#161412] hover:text-[#FDFBF7] hover:border-[#161412] transition-colors whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                Plan PDF
              </button>
            </div>
            </div>
          </GlassScrollStage>

          {/* Right: Visual Architectural Floor Plan & Interior Preview Card (5 cols) */}
          <GlassScrollStage tone="dark" className="lg:col-span-5 rounded-3xl">
            <div className="relative h-full overflow-hidden rounded-3xl border border-[#161412]/10 bg-[#161412] min-h-[290px] sm:min-h-[340px] flex flex-col justify-between">
            <ResilientImage
              src={
                selectedPlan.id === '1bhk'
                  ? ASSET_IMAGES.livingRoom
                  : selectedPlan.id === '3bhk'
                    ? ASSET_IMAGES.masterBedroom
                    : ASSET_IMAGES.aerialSevenTowers
              }
              alt={`${selectedPlan.title} architectural perspective — Mohak Garden City`}
              className="absolute inset-0 h-full w-full object-cover opacity-85 sm:opacity-75"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0D0C0A]/84 via-[#0D0C0A]/15 to-[#0D0C0A]/35"
            />

            <div className="relative z-10 p-4 sm:p-6 flex items-center justify-between gap-3">
              <span className="glass-dark-subtle rounded-xl px-3 py-1 sm:px-3.5 sm:py-1.5 font-mono text-[10px] sm:text-[11px] font-medium text-[#E6CFA3]">
                E-Block Plan
              </span>
              <button
                type="button"
                onClick={onOpenFloorPlanPdf}
                aria-label="Inspect full-screen official E-Block Floor Plan PDF"
                className="inline-flex items-center gap-1.5 rounded-xl glass-dark-subtle px-3 py-1.5 sm:px-3.5 sm:py-2 font-sans text-xs font-semibold text-[#FDFBF7] hover:bg-white/20 transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5 text-[#E6CFA3]" />
                Inspect
              </button>
            </div>

            <div className="relative z-10 p-4 sm:p-6">
              <div className="glass-dark-subtle sm:glass-dark rounded-2xl p-3.5 sm:p-5 text-[#FDFBF7]">
                <p className="hidden sm:block font-sans text-[11px] font-semibold tracking-[0.16em] text-[#E6CFA3]">
                  Compare All 3 Launch Configurations
                </p>
                <div className="sm:mt-3 divide-y divide-white/12">
                  {RESIDENCE_PLANS.map((p) => {
                    const active = p.id === selectedPlanId;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedPlanId(p.id)}
                        className={`w-full py-1.5 sm:py-2.5 flex items-center justify-between gap-3 text-left transition-colors ${
                          active ? 'text-[#E6CFA3]' : 'text-[#DED7CB] hover:text-white'
                        }`}
                      >
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
                          <span className="font-sans text-xs sm:text-sm font-semibold">{p.config}</span>
                          <span className="font-mono text-[11px] sm:text-xs opacity-80">
                            {p.usableAreaLabel.replace(' Usable Sq.ft.', ' Sq.ft.')}
                          </span>
                        </div>
                        <span className="font-mono text-xs sm:text-sm font-semibold tabular-nums shrink-0">
                          ₹{p.basePriceLakhs.toFixed(2)} L*
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            </div>
          </GlassScrollStage>
        </div>

        {/* Frosted Glass Interactive Home Loan EMI Estimator */}
        <GlassScrollStage tone="light" className="rounded-3xl">
          <div className="rounded-3xl glass-light-elevated glass-optical-rim p-4 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 border-b border-[#161412]/10 pb-4 sm:pb-5 mb-4 sm:mb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-2xl bg-[#161412] text-[#E6CFA3]">
                <Calculator className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div>
                <h3 className="font-display text-xl sm:text-3xl font-medium text-[#161412]">
                  EMI Estimator
                </h3>
                <p className="hidden sm:block font-sans text-xs text-[#6E655B]">
                  Live calculation for {selectedPlan.title} ({selectedPlan.usableAreaLabel})
                </p>
              </div>
            </div>

            <div className="inline-flex rounded-xl bg-[#EFEAE1] p-1 self-start md:self-auto">
              {RESIDENCE_PLANS.map((plan) => (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedPlanId(plan.id)}
                  className={`px-3.5 sm:px-4 py-1.5 rounded-lg font-sans text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedPlanId === plan.id
                      ? 'bg-[#161412] text-[#FDFBF7]'
                      : 'text-[#524B43] hover:text-[#161412]'
                  }`}
                >
                  {plan.config}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-center">
            {/* Sliders */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 font-sans text-xs sm:text-sm mb-2">
                  <label htmlFor="emi-downpayment" className="font-medium text-[#2C2824]">
                    Down Payment
                  </label>
                  <span className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-[#161412]">
                    {downPaymentPct}% ({formatIndianCurrency(emi.downPaymentRupees)})
                  </span>
                </div>
                <input
                  id="emi-downpayment"
                  type="range"
                  min={10}
                  max={50}
                  step={5}
                  value={downPaymentPct}
                  onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                  className="arch-slider w-full"
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 font-sans text-xs sm:text-sm mb-2">
                  <label htmlFor="emi-rate" className="font-medium text-[#2C2824]">
                    Interest Rate (p.a.)
                  </label>
                  <span className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-[#161412]">
                    {interestRate.toFixed(2)}%
                  </span>
                </div>
                <input
                  id="emi-rate"
                  type="range"
                  min={7.5}
                  max={11.0}
                  step={0.25}
                  value={interestRate}
                  onChange={(e) => setInterestRate(Number(e.target.value))}
                  className="arch-slider w-full"
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 font-sans text-xs sm:text-sm mb-2">
                  <label htmlFor="emi-tenure" className="font-medium text-[#2C2824]">
                    Loan Tenure
                  </label>
                  <span className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-[#161412]">
                    {tenureYears} Years
                  </span>
                </div>
                <input
                  id="emi-tenure"
                  type="range"
                  min={10}
                  max={30}
                  step={5}
                  value={tenureYears}
                  onChange={(e) => setTenureYears(Number(e.target.value))}
                  className="arch-slider w-full"
                />
              </div>
            </div>

            {/* Live Financial Summary */}
            <div className="lg:col-span-5 rounded-2xl bg-[#161412] p-4 sm:p-6 text-[#FDFBF7]">
              <p className="font-sans text-xs text-[#CEC5B9]">Estimated Monthly EMI</p>
              <p
                data-testid="emi-monthly-value"
                className="font-mono tabular-nums text-2xl sm:text-4xl font-semibold text-white mt-1"
              >
                {formatIndianCurrency(emi.monthlyEmiRupees)}
                <span className="text-xs sm:text-sm font-sans font-normal text-[#B8AEA2]"> / month</span>
              </p>

              <dl className="mt-4 sm:mt-5 space-y-2 sm:space-y-2.5 border-t border-white/12 pt-3.5 sm:pt-4 font-sans text-xs">
                <div className="flex items-center justify-between">
                  <dt className="text-[#CEC5B9]">Agreement Value</dt>
                  <dd className="font-mono tabular-nums font-semibold text-white">
                    {formatLakhs(emi.effectivePriceLakhs)}*
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#CEC5B9]">Usable Area</dt>
                  <dd className="font-mono tabular-nums font-semibold text-[#E6CFA3]">
                    {selectedPlan.usableAreaLabel}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#CEC5B9]">Loan Principal</dt>
                  <dd className="font-mono tabular-nums font-medium text-white">
                    {formatIndianCurrency(emi.loanAmountRupees)}
                  </dd>
                </div>
              </dl>

              <p className="hidden sm:block mt-4 font-sans text-[11px] text-[#A89F93] leading-relaxed">
                Indicative figures for planning. Complete cost sheet, stamp duty, registration, and bank home loan sanction options are provided at the sales lounge.
              </p>
            </div>
          </div>
          </div>
        </GlassScrollStage>
      </div>
    </section>
  );
}
