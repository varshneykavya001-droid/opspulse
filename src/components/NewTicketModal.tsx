import { useState } from 'react';
import { X } from 'lucide-react';
import type { Priority, ServiceTicket, SlaStatus } from '../types';

interface NewTicketModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (ticket: ServiceTicket) => void;
  cities: string[];
  categories: string[];
  nextIdNumber: number;
}

const TARGET_MAP: Record<Priority, number> = {
  Critical: 2,
  High: 4,
  Medium: 8,
  Low: 16,
};

export function NewTicketModal({
  open,
  onClose,
  onCreate,
  cities,
  categories,
  nextIdNumber,
}: NewTicketModalProps) {
  const [city, setCity] = useState(cities[0] ?? 'Gurugram');
  const [category, setCategory] = useState(categories[0] ?? 'Appliance Repair');
  const [partner, setPartner] = useState('');
  const [customer, setCustomer] = useState('');
  const [issue, setIssue] = useState('');
  const [priority, setPriority] = useState<Priority>('High');
  const [status, setStatus] = useState<SlaStatus>('On Track');
  const [resolutionHours, setResolutionHours] = useState('2.5');
  const [orderValueInr, setOrderValueInr] = useState('1800');
  const [rootCause, setRootCause] = useState('Peak-hour partner capacity crunch');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issue.trim() || !partner.trim()) return;

    const today = new Date().toISOString().slice(0, 10);
    const id = `OPS-${nextIdNumber}`;
    const ticket: ServiceTicket = {
      id,
      createdAt: today,
      city,
      category,
      partner: partner.trim(),
      customer: customer.trim() || 'Walk-in Customer',
      issue: issue.trim(),
      priority,
      status,
      slaTargetHours: TARGET_MAP[priority],
      resolutionHours: Math.max(0.1, Number(resolutionHours) || 1),
      csat: status === 'Resolved' ? 4.6 : null,
      orderValueInr: Math.max(0, Math.round(Number(orderValueInr) || 0)),
      rootCause: status === 'On Track' || status === 'Resolved' ? 'On-time resolution — no escalation' : rootCause.trim(),
      notes: [
        {
          id: `${id}-n1`,
          timestamp: `${today} ${new Date().toTimeString().slice(0, 5)}`,
          author: 'Operations Lead',
          text: 'Logged manually through OpsPulse command center.',
        },
      ],
    };

    onCreate(ticket);
    setPartner('');
    setCustomer('');
    setIssue('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Log Service Ticket</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Adds directly to live state &amp; recalculates all KPIs
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Issue Summary *
            </label>
            <input
              required
              type="text"
              value={issue}
              onChange={(e) => setIssue(e.target.value)}
              placeholder="e.g. Split AC compressor trip escalation"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-brand-600 focus:bg-white dark:focus:bg-slate-950 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Hub / City</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-slate-800 dark:text-slate-100"
              >
                {(cities.length ? cities : ['Gurugram', 'Noida', 'Delhi NCR', 'Jaipur', 'Aligarh']).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-slate-800 dark:text-slate-100"
              >
                {(categories.length ? categories : ['Appliance Repair', 'Home Cleaning', 'Plumbing', 'Electrical', 'Salon & Wellness']).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Assigned Partner *</label>
              <input
                required
                type="text"
                value={partner}
                onChange={(e) => setPartner(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white focus:border-brand-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Customer</label>
              <input
                type="text"
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
                placeholder="Optional name"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white focus:border-brand-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-slate-800 dark:text-slate-100"
              >
                {(['Critical', 'High', 'Medium', 'Low'] as Priority[]).map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as SlaStatus)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-slate-800 dark:text-slate-100"
              >
                {(['On Track', 'At Risk', 'Breached', 'Resolved'] as SlaStatus[]).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Hours</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={resolutionHours}
                onChange={(e) => setResolutionHours(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-2 text-slate-900 dark:text-white tabular-nums"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Value (₹)</label>
              <input
                type="number"
                min="0"
                step="50"
                value={orderValueInr}
                onChange={(e) => setOrderValueInr(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-2 text-slate-900 dark:text-white tabular-nums"
              />
            </div>
          </div>

          {(status === 'At Risk' || status === 'Breached') && (
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Root Cause</label>
              <input
                type="text"
                value={rootCause}
                onChange={(e) => setRootCause(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
              />
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-brand-700 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-800 transition-colors"
            >
              Create Ticket
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
