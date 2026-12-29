import { useState, useMemo } from 'react';
import { ArrowUpDown, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import type { Priority, ServiceTicket, SlaStatus } from '../types';
import { formatInr } from '../utils/analytics';

interface TicketTableProps {
  tickets: ServiceTicket[];
  onSelectTicket: (ticket: ServiceTicket) => void;
  compact?: boolean;
}

type SortKey = 'createdAt' | 'priority' | 'status' | 'resolutionHours' | 'orderValueInr';

const STATUS_BADGE: Record<SlaStatus, string> = {
  Resolved: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/20',
  'On Track': 'bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-400/20',
  'At Risk': 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/20',
  Breached: 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/20',
};

const PRIORITY_DOT: Record<Priority, string> = {
  Critical: 'bg-rose-500',
  High: 'bg-amber-500',
  Medium: 'bg-sky-500',
  Low: 'bg-slate-400',
};

const PRIORITY_RANK: Record<Priority, number> = { Critical: 4, High: 3, Medium: 2, Low: 1 };
const STATUS_RANK: Record<SlaStatus, number> = { Breached: 4, 'At Risk': 3, 'On Track': 2, Resolved: 1 };

export function TicketTable({ tickets, onSelectTicket, compact = false }: TicketTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('createdAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  const pageSize = compact ? 8 : 14;

  const sorted = useMemo(() => {
    const copy = [...tickets];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'createdAt') cmp = a.createdAt.localeCompare(b.createdAt);
      else if (sortKey === 'priority') cmp = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      else if (sortKey === 'status') cmp = STATUS_RANK[a.status] - STATUS_RANK[b.status];
      else if (sortKey === 'resolutionHours') cmp = a.resolutionHours - b.resolutionHours;
      else if (sortKey === 'orderValueInr') cmp = a.orderValueInr - b.orderValueInr;
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return copy;
  }, [tickets, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const rows = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir('desc');
    }
    setPage(1);
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-5 py-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            {compact ? 'Recent Service Tickets' : 'Service Tickets Queue'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Click any row to inspect root cause, update SLA status, or log notes
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          {tickets.length} rows
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-xs">
          <thead className="bg-slate-50 dark:bg-slate-900/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="px-5 py-3">Ticket / Issue</th>
              <th className="px-3 py-3">Hub &amp; Category</th>
              <th className="px-3 py-3">Partner</th>
              <th className="px-3 py-3">
                <button type="button" onClick={() => toggleSort('priority')} className="inline-flex items-center gap-1 hover:text-slate-800 dark:hover:text-white">
                  Priority <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-3">
                <button type="button" onClick={() => toggleSort('status')} className="inline-flex items-center gap-1 hover:text-slate-800 dark:hover:text-white">
                  SLA Status <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-3">
                <button type="button" onClick={() => toggleSort('resolutionHours')} className="inline-flex items-center gap-1 hover:text-slate-800 dark:hover:text-white">
                  Res / Target <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-3">CSAT</th>
              <th className="px-3 py-3 text-right">
                <button type="button" onClick={() => toggleSort('orderValueInr')} className="inline-flex items-center gap-1 hover:text-slate-800 dark:hover:text-white">
                  Value <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-5 py-3 text-right">
                <button type="button" onClick={() => toggleSort('createdAt')} className="inline-flex items-center gap-1 hover:text-slate-800 dark:hover:text-white">
                  Date <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-5 py-12 text-center text-sm text-slate-400">
                  No tickets match your active filters. Try clearing filters or logging a new ticket.
                </td>
              </tr>
            ) : (
              rows.map((t) => {
                const overTarget = t.resolutionHours > t.slaTargetHours;
                return (
                  <tr
                    key={t.id}
                    onClick={() => onSelectTicket(t)}
                    className="cursor-pointer hover:bg-slate-50/90 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="px-5 py-3.5 max-w-[260px]">
                      <div className="font-semibold text-slate-900 dark:text-white tabular-nums">{t.id}</div>
                      <div className="text-slate-500 dark:text-slate-400 truncate mt-0.5">{t.issue}</div>
                    </td>
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <div className="font-medium text-slate-800 dark:text-slate-200">{t.city}</div>
                      <div className="text-slate-400 text-[11px]">{t.category}</div>
                    </td>
                    <td className="px-3 py-3.5 whitespace-nowrap text-slate-700 dark:text-slate-300 font-medium">
                      {t.partner}
                    </td>
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-medium">
                        <span className={`h-2 w-2 rounded-full ${PRIORITY_DOT[t.priority]}`} />
                        {t.priority}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${STATUS_BADGE[t.status]}`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 whitespace-nowrap tabular-nums">
                      <span className={overTarget ? 'font-semibold text-rose-600 dark:text-rose-400' : 'text-slate-800 dark:text-slate-200 font-medium'}>
                        {t.resolutionHours}h
                      </span>
                      <span className="text-slate-400"> / {t.slaTargetHours}h</span>
                    </td>
                    <td className="px-3 py-3.5 whitespace-nowrap tabular-nums">
                      {t.csat !== null ? (
                        <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-200">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {t.csat.toFixed(1)}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-3 py-3.5 text-right whitespace-nowrap font-medium text-slate-800 dark:text-slate-200 tabular-nums">
                      {formatInr(t.orderValueInr)}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap text-slate-500 dark:text-slate-400 tabular-nums">
                      {t.createdAt}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          <span className="tabular-nums">
            Page {safePage} of {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
