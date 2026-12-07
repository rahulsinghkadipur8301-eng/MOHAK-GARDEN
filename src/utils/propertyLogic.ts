export type ConfigType = '1 BHK' | '2 BHK' | '3 BHK' | '1, 2 & 3 BHK';
export type BuyingTimeline = 'Immediately' | 'Within 3 Months' | '3 to 6 Months' | 'Exploring Options';
export type VisitMode = 'In-Person Show Flat Tour' | 'Complimentary Chauffeur Pick-up' | 'Live 3D & Video Walkthrough';
export type LeadStatus = 'New' | 'Contacted' | 'Visit Scheduled' | 'Offer Shared';

export interface LeadInput {
  name: string;
  phone: string;
  configuration: ConfigType;
  timeline: BuyingTimeline;
  budgetFit: string;
  openToVirarEast: string;
  consent: boolean;
  source?: string;
}

export interface LeadRecord {
  id: string;
  name: string;
  phone: string;
  configuration: ConfigType;
  timeline: BuyingTimeline;
  budgetFit: string;
  openToVirarEast: string;
  source: string;
  status: LeadStatus;
  createdAt: string;
  notes: string;
}

export interface SiteVisitInput {
  name: string;
  phone: string;
  configuration: ConfigType;
  visitMode: VisitMode;
  date: string;
  timeSlot: string;
  guests: number;
}

export interface SiteVisitRecord extends SiteVisitInput {
  id: string;
  referenceCode: string;
  createdAt: string;
  status: 'Confirmed';
}

export interface EmiCalculationInput {
  basePriceLakhs: number;
  spotDiscountLakhs: number;
  downPaymentPercent: number;
  annualInterestRate: number;
  tenureYears: number;
}

export interface EmiCalculationResult {
  effectivePriceLakhs: number;
  effectivePriceRupees: number;
  downPaymentRupees: number;
  loanAmountRupees: number;
  monthlyEmiRupees: number;
  totalInterestRupees: number;
  totalPayableRupees: number;
  spotSavingsRupees: number;
}

export function sanitizeText(value: string, maxLen = 120): string {
  return value.replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, maxLen);
}

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

export function isValidIndianPhone(raw: string): boolean {
  const normalized = normalizeIndianPhone(raw);
  return /^[6-9]\d{9}$/.test(normalized);
}

export function validateLeadInput(input: LeadInput): Record<string, string> {
  const errors: Record<string, string> = {};
  const cleanName = sanitizeText(input.name, 80);

  if (cleanName.length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  }
  if (!isValidIndianPhone(input.phone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number starting with 6-9.';
  }
  if (!input.consent) {
    errors.consent = 'Please authorize Mohak Garden City sales advisors to contact you.';
  }
  return errors;
}

export function validateSiteVisitInput(input: SiteVisitInput): Record<string, string> {
  const errors: Record<string, string> = {};
  const cleanName = sanitizeText(input.name, 80);

  if (cleanName.length < 2) {
    errors.name = 'Please enter your full name.';
  }
  if (!isValidIndianPhone(input.phone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
    errors.date = 'Select a preferred visit date.';
  }
  if (!input.timeSlot) {
    errors.timeSlot = 'Select a preferred time slot.';
  }
  if (!Number.isInteger(input.guests) || input.guests < 1 || input.guests > 6) {
    errors.guests = 'Party size must be between 1 and 6 visitors.';
  }
  return errors;
}

export function calculateHomeLoanEmi(input: EmiCalculationInput): EmiCalculationResult {
  const clampedDiscount = Math.max(0, Math.min(input.spotDiscountLakhs, input.basePriceLakhs));
  const effectivePriceLakhs = Number((input.basePriceLakhs - clampedDiscount).toFixed(2));
  const effectivePriceRupees = Math.round(effectivePriceLakhs * 100000);
  const spotSavingsRupees = Math.round(clampedDiscount * 100000);

  const downPct = Math.max(10, Math.min(60, input.downPaymentPercent));
  const downPaymentRupees = Math.round((effectivePriceRupees * downPct) / 100);
  const loanAmountRupees = Math.max(0, effectivePriceRupees - downPaymentRupees);

  const months = Math.max(12, Math.round(input.tenureYears * 12));
  const monthlyRate = Math.max(0, input.annualInterestRate) / 12 / 100;

  let monthlyEmiRupees = 0;
  if (loanAmountRupees > 0) {
    if (monthlyRate === 0) {
      monthlyEmiRupees = Math.round(loanAmountRupees / months);
    } else {
      const factor = Math.pow(1 + monthlyRate, months);
      monthlyEmiRupees = Math.round((loanAmountRupees * monthlyRate * factor) / (factor - 1));
    }
  }

  const totalPayableRupees = monthlyEmiRupees * months;
  const totalInterestRupees = Math.max(0, totalPayableRupees - loanAmountRupees);

  return {
    effectivePriceLakhs,
    effectivePriceRupees,
    downPaymentRupees,
    loanAmountRupees,
    monthlyEmiRupees,
    totalInterestRupees,
    totalPayableRupees,
    spotSavingsRupees,
  };
}

export function formatIndianCurrency(amountRupees: number): string {
  const rounded = Math.round(amountRupees);
  return `₹${rounded.toLocaleString('en-IN')}`;
}

export function formatLakhs(lakhs: number): string {
  return `₹${lakhs.toFixed(2)} L`;
}

export function generateUpcomingDates(count = 7, baseDate = new Date()): Array<{ iso: string; dayLabel: string; dateLabel: string }> {
  const results: Array<{ iso: string; dayLabel: string; dateLabel: string }> = [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  for (let i = 1; i <= count; i++) {
    const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    results.push({
      iso: `${yyyy}-${mm}-${dd}`,
      dayLabel: i === 1 ? 'Tomorrow' : dayNames[d.getDay()],
      dateLabel: `${d.getDate()} ${monthNames[d.getMonth()]}`,
    });
  }
  return results;
}

export function buildBookingReference(sequence: number): string {
  const padded = String(sequence).padStart(4, '0');
  return `MGC-${padded}`;
}
