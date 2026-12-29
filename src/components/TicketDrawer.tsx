import { useState } from 'react';
import { Clock, MapPin, Send, Star, Tag, Trash2, User, X } from 'lucide-react';
import type { ServiceTicket, SlaStatus } from '../types';
import { formatInr } from '../utils/analytics';

interface TicketDrawerProps {
  ticket: ServiceTicket | null;
  onClose: () => void;
  onUpdateStatus: (id: string, status: SlaStatus) => void;
  onAddNote: (id: string, text: string) => void;
  onDelete: (id: string) => void;
}

const STATUSES: SlaStatus[] = ['On Track', 'At Risk', 'Breached', 'Resolved'];

const STATUS_BUTTON_ACTIVE: Record<SlaStatus, string> = {
  'On Track': 'bg-sky-600 text-white border-sky-600',
  'At Risk': 'bg-amber-500 text-white border-amber-500',
  Breached: 'bg-rose-600 text-white border-rose-600',
  Resolved: 'bg-emerald-600 text-white border-emerald-600',
};

export function TicketDrawer({
  ticket,
  onClose,
  onUpdateStatus,
  onAddNote,
  onDelete,
}: TicketDrawerProps) {
  const [noteText, setNoteText] = useState('');

  if (!ticket) return null;

  const overTarget = ticket.resolutionHours > ticket.slaTargetHours;
  const pctOfTarget = Math.min(100, Math.round((ticket.resolutionHours / ticket.slaTargetHours) * 100));

  const submitNote = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = noteText.trim();
    if (!trimmed) return;
    onAddNote(ticket.id, trimmed);
    setNoteText('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative flex h-full w-full max-w-md flex-col bg-white dark:bg-[#0F172A] border-l border-slate-200 dark:border-slate-800 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-6 py-5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-brand-700 dark:text-brand-200 tabular-nums">
                {ticket.id}
              </span>
              <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                {ticket.priority}
              </span>
            </div>
            <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white leading-snug">
              {ticket.issue}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600"
            aria-label="Close ticket drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Status switcher */}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Update SLA Status
            </div>
            <div className="grid grid-cols-2 gap-2">
              {STATUSES.map((s) => {
                const active = ticket.status === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onUpdateStatus(ticket.id, s)}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? STATUS_BUTTON_ACTIVE[s]
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          {/* SLA Meter */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                SLA Resolution Window
              </span>
              <span className={`font-bold tabular-nums ${overTarget ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                {ticket.resolutionHours}h / {ticket.slaTargetHours}h target
              </span>
            </div>
            <div className="mt-2.5 h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full ${overTarget ? 'bg-rose-500' : pctOfTarget >= 75 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                style={{ width: `${pctOfTarget}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
              {overTarget
                ? `Exceeded target by ${(ticket.resolutionHours - ticket.slaTargetHours).toFixed(1)} hrs.`
                : `${(ticket.slaTargetHours - ticket.resolutionHours).toFixed(1)} hrs remaining inside SLA target.`}
            </p>
          </div>

          {/* Metadata grid */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-slate-100 dark:border-slate-800 p-3">
              <div className="inline-flex items-center gap-1 text-slate-400">
                <MapPin className="h-3 w-3" /> Hub
              </div>
              <div className="mt-1 font-semibold text-slate-900 dark:text-white">{ticket.city}</div>
            </div>
            <div className="rounded-xl border border-slate-100 dark:border-slate-800 p-3">
              <div className="inline-flex items-center gap-1 text-slate-400">
                <Tag className="h-3 w-3" /> Category
              </div>
              <div className="mt-1 font-semibold text-slate-900 dark:text-white">{ticket.category}</div>
            </div>
            <div className="rounded-xl border border-slate-100 dark:border-slate-800 p-3">
              <div className="inline-flex items-center gap-1 text-slate-400">
                <User className="h-3 w-3" /> Partner
              </div>
              <div className="mt-1 font-semibold text-slate-900 dark:text-white">{ticket.partner}</div>
            </div>
            <div className="rounded-xl border border-slate-100 dark:border-slate-800 p-3">
              <div className="inline-flex items-center gap-1 text-slate-400">
                <User className="h-3 w-3" /> Customer
              </div>
              <div className="mt-1 font-semibold text-slate-900 dark:text-white">{ticket.customer}</div>
            </div>
            <div className="rounded-xl border border-slate-100 dark:border-slate-800 p-3">
              <div className="text-slate-400">Order Value</div>
              <div className="mt-1 font-semibold text-slate-900 dark:text-white tabular-nums">
                {formatInr(ticket.orderValueInr)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-100 dark:border-slate-800 p-3">
              <div className="inline-flex items-center gap-1 text-slate-400">
                <Star className="h-3 w-3" /> CSAT Rating
              </div>
              <div className="mt-1 font-semibold text-slate-900 dark:text-white tabular-nums">
                {ticket.csat !== null ? `${ticket.csat.toFixed(1)} / 5.0` : 'Pending'}
              </div>
            </div>
          </div>

          {/* Root cause */}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Logged Root Cause
            </div>
            <p className="rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 p-3 text-xs text-slate-700 dark:text-slate-300">
              {ticket.rootCause}
            </p>
          </div>

          {/* Activity Notes */}
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Operations Log ({ticket.notes.length})
            </div>
            <div className="space-y-2.5">
              {ticket.notes.map((n) => (
                <div
                  key={n.id}
                  className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 p-3 text-xs"
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">{n.author}</span>
                    <span className="tabular-nums">{n.timestamp}</span>
                  </div>
                  <p className="mt-1 text-slate-700 dark:text-slate-200 leading-relaxed">{n.text}</p>
                </div>
              ))}
            </div>

            <form onSubmit={submitNote} className="mt-3 flex gap-2">
              <input
                type="text"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Add escalation update or SOP note..."
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-brand-700 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-800 transition-colors"
              >
                <Send className="h-3.5 w-3.5" />
                Log
              </button>
            </form>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50">
          <button
            type="button"
            onClick={() => onDelete(ticket.id)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete ticket
          </button>
          <span className="text-[11px] text-slate-400 tabular-nums">Created {ticket.createdAt}</span>
        </div>
      </div>
    </div>
  );
}
