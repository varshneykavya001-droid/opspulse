import { useState, useMemo } from 'react';
import { ArrowUpDown, Star } from 'lucide-react';
import type { PartnerMetric } from '../types';
import { formatInr } from '../utils/analytics';

interface PartnerTableProps {
  partners: PartnerMetric[];
}

type PartnerSortKey = 'slaPct' | 'tickets' | 'breached' | 'avgResolutionHours' | 'avgCsat' | 'revenueInr';

const TIER_STYLES: Record<PartnerMetric['riskTier'], string> = {
  'Top Performer': 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/20',
  Healthy: 'bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-400/20',
  Watchlist: 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/20',
  Critical: 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/20',
};

export function PartnerTable({ partners }: PartnerTableProps) {
  const [sortKey, setSortKey] = useState<PartnerSortKey>('slaPct');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const sorted = useMemo(() => {
    return [...partners].sort((a, b) => {
      const diff = a[sortKey] - b[sortKey];
      return sortDir === 'asc' ? diff : -diff;
    });
  }, [partners, sortKey, sortDir]);

  const toggleSort = (key: PartnerSortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Partner SLA Leaderboard
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Performance tiers computed automatically from filtered SLA compliance
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          {partners.length} active partners
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] text-left text-xs">
          <thead className="bg-slate-50 dark:bg-slate-900/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="px-5 py-3">Partner</th>
              <th className="px-3 py-3">Primary Hub / Vertical</th>
              <th className="px-3 py-3">
                <button type="button" onClick={() => toggleSort('tickets')} className="inline-flex items-center gap-1 hover:text-slate-800 dark:hover:text-white">
                  Tickets <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-3">
                <button type="button" onClick={() => toggleSort('breached')} className="inline-flex items-center gap-1 hover:text-slate-800 dark:hover:text-white">
                  Breached <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-3 min-w-[160px]">
                <button type="button" onClick={() => toggleSort('slaPct')} className="inline-flex items-center gap-1 hover:text-slate-800 dark:hover:text-white">
                  SLA Compliance <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-3">
                <button type="button" onClick={() => toggleSort('avgResolutionHours')} className="inline-flex items-center gap-1 hover:text-slate-800 dark:hover:text-white">
                  Avg Res <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-3">
                <button type="button" onClick={() => toggleSort('avgCsat')} className="inline-flex items-center gap-1 hover:text-slate-800 dark:hover:text-white">
                  CSAT <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-3 py-3 text-right">
                <button type="button" onClick={() => toggleSort('revenueInr')} className="inline-flex items-center gap-1 hover:text-slate-800 dark:hover:text-white">
                  Order Value <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-5 py-3 text-right">Tier</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {sorted.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-5 py-12 text-center text-sm text-slate-400">
                  No partner records match your active filters.
                </td>
              </tr>
            ) : (
              sorted.map((p) => (
                <tr key={p.partner} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                    {p.partner}
                  </td>
                  <td className="px-3 py-3.5 whitespace-nowrap">
                    <div className="text-slate-800 dark:text-slate-200 font-medium">{p.primaryCity}</div>
                    <div className="text-[11px] text-slate-400">{p.primaryCategory}</div>
                  </td>
                  <td className="px-3 py-3.5 tabular-nums font-medium text-slate-800 dark:text-slate-200">
                    {p.tickets}
                  </td>
                  <td className="px-3 py-3.5 tabular-nums">
                    <span className={p.breached > 0 ? 'font-semibold text-rose-600 dark:text-rose-400' : 'text-slate-400'}>
                      {p.breached}
                    </span>
                  </td>
                  <td className="px-3 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="h-2 flex-1 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            p.slaPct >= 92 ? 'bg-emerald-500' : p.slaPct >= 82 ? 'bg-sky-500' : p.slaPct >= 70 ? 'bg-amber-500' : 'bg-rose-500'
                          }`}
                          style={{ width: `${Math.min(100, p.slaPct)}%` }}
                        />
                      </div>
                      <span className="w-11 text-right font-bold text-slate-900 dark:text-white tabular-nums">
                        {p.slaPct}%
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-3.5 tabular-nums text-slate-700 dark:text-slate-300">
                    {p.avgResolutionHours}h
                  </td>
                  <td className="px-3 py-3.5 tabular-nums">
                    {p.avgCsat > 0 ? (
                      <span className="inline-flex items-center gap-1 font-medium text-slate-800 dark:text-slate-200">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {p.avgCsat.toFixed(1)}
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-3 py-3.5 text-right tabular-nums font-medium text-slate-800 dark:text-slate-200">
                    {formatInr(p.revenueInr)}
                  </td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${TIER_STYLES[p.riskTier]}`}>
                      {p.riskTier}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
