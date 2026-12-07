import { useState } from 'react';
import { Calendar, PhoneCall, X } from 'lucide-react';
import type { LeadRecord, LeadStatus, SiteVisitRecord } from '../utils/propertyLogic';

interface AgentDeskDrawerProps {
  open: boolean;
  leads: LeadRecord[];
  bookings: SiteVisitRecord[];
  connected: boolean;
  onClose: () => void;
  onUpdateLeadStatus: (id: string, status: LeadStatus) => Promise<void>;
}

const STATUS_OPTIONS: LeadStatus[] = ['New', 'Contacted', 'Visit Scheduled', 'Offer Shared'];

export function AgentDeskDrawer({
  open,
  leads,
  bookings,
  connected,
  onClose,
  onUpdateLeadStatus,
}: AgentDeskDrawerProps) {
  const [activeTab, setActiveTab] = useState<'leads' | 'bookings'>('leads');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  if (!open) return null;

  const handleStatusChange = async (id: string, status: LeadStatus) => {
    setUpdatingId(id);
    try {
      await onUpdateLeadStatus(id, status);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="agent-desk-title"
      className="fixed inset-0 z-50 flex justify-end bg-[#14110E]/70"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl h-full bg-[#FAF7F2] border-l border-[#DDD2C3] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E5DBCD] bg-white px-6 py-5">
          <div>
            <p className="text-xs font-medium text-[#74695D]">
              Sales Advisor Console · {connected ? 'Real-Time Stream Active' : 'Syncing'}
            </p>
            <h2 id="agent-desk-title" className="font-display text-3xl font-semibold text-[#1A1714] mt-0.5">
              Live Lead &amp; Visit Desk
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Agent Lead Desk"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DDD2C3] text-[#1A1714] hover:bg-[#F1EAE0]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Desk Tabs */}
        <div className="border-b border-[#E5DBCD] bg-[#F5EFE6] px-6 py-3 flex items-center justify-between gap-3">
          <div className="inline-flex rounded-lg bg-[#E5DBCD] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('leads')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'leads' ? 'bg-[#1A1714] text-[#FAF7F2]' : 'text-[#4D443B]'
              }`}
            >
              Client Leads ({leads.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bookings')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'bookings' ? 'bg-[#1A1714] text-[#FAF7F2]' : 'text-[#4D443B]'
              }`}
            >
              Scheduled Visits ({bookings.length})
            </button>
          </div>
          <span className="text-xs text-[#6B6156] hidden sm:inline">
            Updates sync instantly across agents
          </span>
        </div>

        {/* Content List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {activeTab === 'leads' ? (
            leads.length === 0 ? (
              <p className="text-sm text-[#6B6156] text-center py-12">
                No incoming leads yet. Submit the enquiry form to watch real-time updates appear here.
              </p>
            ) : (
              leads.map((lead) => (
                <article
                  key={lead.id}
                  data-testid={`agent-lead-${lead.id}`}
                  className="rounded-xl border border-[#DDD2C3] bg-white p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-[#1A1714]">{lead.name}</h3>
                      <p className="text-xs text-[#6B6156] mt-0.5">
                        {lead.configuration} · {lead.timeline} · {lead.source}
                      </p>
                    </div>
                    <a
                      href={`tel:+91${lead.phone}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDD2C3] px-3 py-1.5 font-mono text-xs font-semibold text-[#1A1714] hover:border-[#1A1714] whitespace-nowrap shrink-0"
                    >
                      <PhoneCall className="w-3.5 h-3.5 text-[#9C7444]" />
                      +91 {lead.phone}
                    </a>
                  </div>

                  <p className="text-xs text-[#4D443B] bg-[#FAF7F2] rounded-lg px-3 py-2 border border-[#EFE7DC]">
                    {lead.notes}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="text-[11px] font-mono text-[#74695D]">
                      Budget: {lead.budgetFit}
                    </span>
                    <div className="flex items-center gap-2">
                      <label htmlFor={`status-${lead.id}`} className="text-[11px] font-medium text-[#6B6156]">
                        Stage
                      </label>
                      <select
                        id={`status-${lead.id}`}
                        disabled={updatingId === lead.id}
                        value={lead.status}
                        onChange={(e) => handleStatusChange(lead.id, e.target.value as LeadStatus)}
                        className="rounded-md border border-[#C9BBA8] bg-[#FAF7F2] px-2.5 py-1 text-xs font-semibold text-[#1A1714]"
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </article>
              ))
            )
          ) : (
            bookings.map((b) => (
              <article
                key={b.id}
                className="rounded-xl border border-[#DDD2C3] bg-white p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs font-semibold text-[#9C7444]">{b.referenceCode}</p>
                    <h3 className="text-base font-semibold text-[#1A1714]">{b.name}</h3>
                  </div>
                  <span className="text-xs font-semibold text-[#2E5D3B]">{b.status}</span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#524940]">
                  <span className="inline-flex items-center gap-1 font-mono">
                    <Calendar className="w-3.5 h-3.5 text-[#9C7444]" />
                    {b.date} · {b.timeSlot}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{b.visitMode}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {b.configuration} ({b.guests} guests)
                  </span>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
