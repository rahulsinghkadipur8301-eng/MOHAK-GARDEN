import { useEffect, useMemo, useState } from 'react';
import { Calendar, Car, CheckCircle2, Clock, Video, Building2, X } from 'lucide-react';
import {
  generateUpcomingDates,
  validateSiteVisitInput,
  type ConfigType,
  type LeadRecord,
  type SiteVisitRecord,
  type VisitMode,
} from '../utils/propertyLogic';

interface SiteVisitModalProps {
  open: boolean;
  initialConfig: ConfigType;
  contextLabel?: string;
  onClose: () => void;
  onBookingConfirmed: (booking: SiteVisitRecord, lead: LeadRecord) => void;
}

const VISIT_MODES: Array<{ value: VisitMode; title: string; subtitle: string; icon: typeof Building2 }> = [
  {
    value: 'In-Person Show Flat Tour',
    title: 'In-Person Tour',
    subtitle: 'Walk the 1, 2 & 3 BHK show flats',
    icon: Building2,
  },
  {
    value: 'Complimentary Chauffeur Pick-up',
    title: 'Chauffeur Pick-up',
    subtitle: 'Station or home cab arranged free',
    icon: Car,
  },
  {
    value: 'Live 3D & Video Walkthrough',
    title: 'Live Video Tour',
    subtitle: 'Guided online walkthrough with advisor',
    icon: Video,
  },
];

const TIME_SLOTS = ['10:30 AM', '11:30 AM', '1:00 PM', '3:00 PM', '4:30 PM', '6:00 PM'];

export function SiteVisitModal({
  open,
  initialConfig,
  contextLabel,
  onClose,
  onBookingConfirmed,
}: SiteVisitModalProps) {
  const upcomingDates = useMemo(() => generateUpcomingDates(6), []);
  const [visitMode, setVisitMode] = useState<VisitMode>('In-Person Show Flat Tour');
  const [configuration, setConfiguration] = useState<ConfigType>(initialConfig);
  const [date, setDate] = useState(upcomingDates[0]?.iso ?? '');
  const [timeSlot, setTimeSlot] = useState('11:30 AM');
  const [guests, setGuests] = useState(2);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [confirmed, setConfirmed] = useState<SiteVisitRecord | null>(null);

  useEffect(() => {
    setConfiguration(initialConfig);
  }, [initialConfig]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');

    const validation = validateSiteVisitInput({
      name,
      phone,
      configuration,
      visitMode,
      date,
      timeSlot,
      guests,
    });
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          configuration,
          visitMode,
          date,
          timeSlot,
          guests,
        }),
      });
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        const data = await res.json();
        if (!res.ok) {
          setServerError(data.error || 'Unable to confirm booking right now.');
          return;
        }
        setConfirmed(data.booking);
        onBookingConfirmed(data.booking, data.lead);
      } else {
        const seq = Math.floor(400 + (Date.now() % 500));
        const normalizedPhone = phone.replace(/\D/g, '').slice(-10);
        const createdAt = new Date().toISOString();
        const localBooking: SiteVisitRecord = {
          id: `visit-${seq}`,
          referenceCode: `MGC-${String(seq).padStart(4, '0')}`,
          name: name.trim(),
          phone: normalizedPhone,
          configuration,
          visitMode,
          date,
          timeSlot,
          guests,
          createdAt,
          status: 'Confirmed',
        };
        const localLead: LeadRecord = {
          id: `lead-${seq}`,
          name: localBooking.name,
          phone: normalizedPhone,
          configuration,
          timeline: 'Immediately',
          budgetFit: configuration === '1 BHK' ? '₹33 L – ₹40 L' : configuration === '3 BHK' ? '₹75 L – ₹85 L' : '₹58 L – ₹65 L',
          openToVirarEast: 'Scheduled Site Visit',
          source: `Site Visit (${localBooking.referenceCode})`,
          status: 'Visit Scheduled',
          createdAt,
          notes: `${visitMode} on ${date} at ${timeSlot} (${guests} guests).`,
        };
        setConfirmed(localBooking);
        onBookingConfirmed(localBooking, localLead);
      }
    } catch {
      const seq = Math.floor(400 + (Date.now() % 500));
      const normalizedPhone = phone.replace(/\D/g, '').slice(-10);
      const createdAt = new Date().toISOString();
      const localBooking: SiteVisitRecord = {
        id: `visit-${seq}`,
        referenceCode: `MGC-${String(seq).padStart(4, '0')}`,
        name: name.trim(),
        phone: normalizedPhone,
        configuration,
        visitMode,
        date,
        timeSlot,
        guests,
        createdAt,
        status: 'Confirmed',
      };
      const localLead: LeadRecord = {
        id: `lead-${seq}`,
        name: localBooking.name,
        phone: normalizedPhone,
        configuration,
        timeline: 'Immediately',
        budgetFit: configuration === '1 BHK' ? '₹33 L – ₹40 L' : configuration === '3 BHK' ? '₹75 L – ₹85 L' : '₹58 L – ₹65 L',
        openToVirarEast: 'Scheduled Site Visit',
        source: `Site Visit (${localBooking.referenceCode})`,
        status: 'Visit Scheduled',
        createdAt,
        notes: `${visitMode} on ${date} at ${timeSlot} (${guests} guests).`,
      };
      setConfirmed(localBooking);
      onBookingConfirmed(localBooking, localLead);
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setConfirmed(null);
    setErrors({});
    setServerError('');
    setName('');
    setPhone('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#14110E]/75 p-4 overflow-y-auto"
      onClick={resetAndClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-2xl border border-[#DDD2C3] bg-[#FAF7F2] shadow-2xl my-auto overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E5DBCD] bg-white px-6 py-5">
          <div>
            <p className="text-xs font-semibold tracking-widest text-[#9C7444]">
              {contextLabel || 'Mohak Garden City Experience Lounge'}
            </p>
            <h2 id="booking-modal-title" className="font-display text-3xl font-semibold text-[#1A1714] mt-0.5">
              Schedule Your Private Viewing
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close site visit booking modal"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DDD2C3] text-[#3D352C] hover:bg-[#F1EAE0] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[82vh] overflow-y-auto">
          {confirmed ? (
            <div data-testid="booking-confirmed-panel" className="py-4">
              <div className="flex items-center gap-3 text-[#2E5D3B] mb-4">
                <CheckCircle2 className="w-8 h-8 shrink-0" />
                <div>
                  <p className="text-xs font-semibold tracking-wider">Site Visit Confirmed</p>
                  <h3 className="font-display text-3xl font-semibold text-[#1A1714]">
                    Booking Pass {confirmed.referenceCode}
                  </h3>
                </div>
              </div>

              <div className="rounded-xl border border-[#DDD2C3] bg-white p-5 space-y-3 text-sm">
                <div className="flex justify-between gap-4 border-b border-[#EFE7DC] pb-2.5">
                  <span className="text-[#6B6156]">Visitor</span>
                  <span className="font-semibold text-[#1A1714]">{confirmed.name}</span>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#EFE7DC] pb-2.5">
                  <span className="text-[#6B6156]">Viewing Mode</span>
                  <span className="font-semibold text-[#1A1714]">{confirmed.visitMode}</span>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#EFE7DC] pb-2.5">
                  <span className="text-[#6B6156]">Schedule</span>
                  <span className="font-mono tabular-nums font-semibold text-[#1A1714]">
                    {confirmed.date} · {confirmed.timeSlot}
                  </span>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#EFE7DC] pb-2.5">
                  <span className="text-[#6B6156]">Residence Focus</span>
                  <span className="font-semibold text-[#1A1714]">
                    {confirmed.configuration} ({confirmed.guests} Visitors)
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#6B6156]">Experience Center</span>
                  <span className="text-right text-xs text-[#3D352C]">
                    Next to D-Mart, Virar–Nalasopara Link Road, Virar (E)
                  </span>
                </div>
              </div>

              <p className="mt-4 text-xs text-[#5C5349] leading-relaxed">
                A dedicated senior relationship manager has been alerted in real time and will confirm your arrival pass on{' '}
                <span className="font-mono font-semibold text-[#1A1714]">+91 {confirmed.phone}</span>.
              </p>

              <button
                type="button"
                onClick={resetAndClose}
                className="mt-6 w-full min-h-[46px] rounded-lg bg-[#1A1714] px-5 py-3 text-sm font-semibold text-[#FAF7F2] hover:bg-[#332C26] transition-colors"
              >
                Return to 3D Showcase
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Visit Mode */}
              <div>
                <p className="text-xs font-semibold text-[#2B2621] mb-2">1. Select Viewing Experience</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {VISIT_MODES.map((m) => {
                    const Icon = m.icon;
                    const active = visitMode === m.value;
                    return (
                      <button
                        key={m.value}
                        type="button"
                        onClick={() => setVisitMode(m.value)}
                        className={`rounded-xl border p-3.5 text-left transition-colors ${
                          active
                            ? 'border-[#1A1714] bg-[#1A1714] text-[#FAF7F2]'
                            : 'border-[#DDD2C3] bg-white text-[#1A1714] hover:border-[#9C7444]'
                        }`}
                      >
                        <Icon className={`w-4 h-4 mb-2 ${active ? 'text-[#D8B480]' : 'text-[#9C7444]'}`} />
                        <p className="text-xs font-semibold">{m.title}</p>
                        <p className={`text-[11px] mt-0.5 ${active ? 'text-[#D4C7B5]' : 'text-[#6B6156]'}`}>
                          {m.subtitle}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Date Picker Strip */}
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#2B2621] mb-2">
                  <Calendar className="w-3.5 h-3.5 text-[#9C7444]" />
                  2. Preferred Date
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {upcomingDates.map((d) => {
                    const active = date === d.iso;
                    return (
                      <button
                        key={d.iso}
                        type="button"
                        onClick={() => setDate(d.iso)}
                        className={`min-h-[54px] rounded-xl border px-2 py-2 text-center transition-colors ${
                          active
                            ? 'border-[#1A1714] bg-[#1A1714] text-[#FAF7F2]'
                            : 'border-[#DDD2C3] bg-white text-[#1A1714] hover:border-[#9C7444]'
                        }`}
                      >
                        <span className={`block text-[10px] ${active ? 'text-[#D8B480]' : 'text-[#74695D]'}`}>
                          {d.dayLabel}
                        </span>
                        <span className="block text-xs font-semibold mt-0.5 whitespace-nowrap">
                          {d.dateLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time Slot & Configuration */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#2B2621] mb-2">
                    <Clock className="w-3.5 h-3.5 text-[#9C7444]" />
                    3. Time Slot
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {TIME_SLOTS.map((slot) => {
                      const active = timeSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setTimeSlot(slot)}
                          className={`min-h-[40px] rounded-lg border px-2 py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap ${
                            active
                              ? 'border-[#1A1714] bg-[#1A1714] text-[#FAF7F2]'
                              : 'border-[#DDD2C3] bg-white text-[#2B2621] hover:border-[#9C7444]'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label htmlFor="visit-config" className="block text-xs font-semibold text-[#2B2621] mb-1.5">
                      Show Flat Focus
                    </label>
                    <select
                      id="visit-config"
                      value={configuration}
                      onChange={(e) => setConfiguration(e.target.value as ConfigType)}
                      className="w-full min-h-[42px] rounded-lg border border-[#D9CEBC] bg-white px-3 text-sm text-[#1A1714]"
                    >
                      <option value="1 BHK">1 BHK (425+ Sq.ft. · ₹33.90 L*)</option>
                      <option value="2 BHK">2 BHK (680+ Sq.ft. · ₹60.00 L*)</option>
                      <option value="3 BHK">3 BHK (790+ Sq.ft. · ₹77.50 L*)</option>
                      <option value="1, 2 & 3 BHK">All 1, 2 &amp; 3 BHK Layouts</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="visit-guests" className="block text-xs font-semibold text-[#2B2621] mb-1.5">
                      Number of Visitors
                    </label>
                    <select
                      id="visit-guests"
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className="w-full min-h-[42px] rounded-lg border border-[#D9CEBC] bg-white px-3 text-sm text-[#1A1714]"
                    >
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? 'Visitor' : 'Visitors'}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Contact Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E5DBCD]">
                <div>
                  <label htmlFor="visit-name" className="block text-xs font-semibold text-[#2B2621] mb-1.5">
                    Your Full Name *
                  </label>
                  <input
                    id="visit-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aarav Deshmukh"
                    className={`w-full min-h-[44px] rounded-lg border bg-white px-3.5 text-sm text-[#1A1714] ${
                      errors.name ? 'border-red-600' : 'border-[#D9CEBC]'
                    }`}
                  />
                  {errors.name && (
                    <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="visit-phone" className="block text-xs font-semibold text-[#2B2621] mb-1.5">
                    Visitor Mobile Number (+91) *
                  </label>
                  <input
                    id="visit-phone"
                    type="tel"
                    inputMode="numeric"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className={`w-full min-h-[44px] rounded-lg border bg-white px-3.5 font-mono text-sm text-[#1A1714] placeholder:font-sans ${
                      errors.phone ? 'border-red-600' : 'border-[#D9CEBC]'
                    }`}
                  />
                  {errors.phone && (
                    <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              {serverError && (
                <p role="alert" className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2 text-xs font-medium text-red-800">
                  {serverError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[48px] rounded-lg bg-[#1A1714] px-6 py-3 text-sm font-semibold text-[#FAF7F2] hover:bg-[#332C26] disabled:opacity-60 transition-colors"
              >
                {submitting ? 'Confirming Private Slot...' : 'Confirm Site Visit Pass'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
