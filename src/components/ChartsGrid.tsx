import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { CategoryMetric, CityMetric, DailyTrendPoint, KpiSummary } from '../types';
import { formatInr } from '../utils/analytics';

interface ChartsGridProps {
  trends: DailyTrendPoint[];
  categories: CategoryMetric[];
  cities: CityMetric[];
  kpi: KpiSummary;
  darkMode: boolean;
  onSelectCity: (city: string) => void;
  onSelectCategory: (category: string) => void;
}

const STATUS_COLORS = {
  Resolved: '#059669',
  'On Track': '#0284C7',
  'At Risk': '#D97706',
  Breached: '#E11D48',
};

export function ChartsGrid({
  trends,
  categories,
  cities,
  kpi,
  darkMode,
  onSelectCity,
  onSelectCategory,
}: ChartsGridProps) {
  const axisColor = darkMode ? '#94A3B8' : '#64748B';
  const gridColor = darkMode ? '#1E293B' : '#E2E8F0';
  const tooltipStyle = {
    backgroundColor: darkMode ? '#0F172A' : '#FFFFFF',
    borderColor: darkMode ? '#334155' : '#E2E8F0',
    borderRadius: '12px',
    fontSize: '12px',
    color: darkMode ? '#F1F5F9' : '#0F172A',
    boxShadow: '0 8px 24px rgba(15,23,42,0.12)',
  };

  const pieData = [
    { name: 'Resolved', value: kpi.resolvedCount, color: STATUS_COLORS.Resolved },
    { name: 'On Track', value: kpi.onTrackCount, color: STATUS_COLORS['On Track'] },
    { name: 'At Risk', value: kpi.atRiskCount, color: STATUS_COLORS['At Risk'] },
    { name: 'Breached', value: kpi.breachedCount, color: STATUS_COLORS.Breached },
  ].filter((d) => d.value > 0);

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      {/* Daily Volume & SLA Compliance */}
      <div className="xl:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Daily Ticket Volume &amp; SLA Compliance
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Volume bars (left) vs SLA compliance % line (right)
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-brand-600/80" />
              Tickets
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" />
              Breached
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-3.5 bg-slate-900 dark:bg-sky-400" />
              SLA %
            </span>
          </div>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={trends} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis dataKey="label" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="left" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[0, 100]}
                tick={{ fill: axisColor, fontSize: 11 }}
                tickFormatter={(v) => `${v}%`}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar yAxisId="left" dataKey="total" name="Total Tickets" fill="#0D9488" fillOpacity={0.8} radius={[6, 6, 0, 0]} maxBarSize={26} />
              <Bar yAxisId="left" dataKey="breached" name="Breached" fill="#E11D48" radius={[6, 6, 0, 0]} maxBarSize={26} />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="slaPct"
                name="SLA Compliance %"
                stroke={darkMode ? '#38BDF8' : '#0F172A'}
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Status Distribution Donut */}
      <div className="xl:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">SLA Status Breakdown</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Live share across filtered tickets</p>
        </div>
        <div className="h-48 w-full mt-2">
          {pieData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-slate-400">
              No matching tickets
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={76}
                  paddingAngle={3}
                  stroke="none"
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="mt-auto grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
          {(['Resolved', 'On Track', 'At Risk', 'Breached'] as const).map((status) => {
            const count =
              status === 'Resolved'
                ? kpi.resolvedCount
                : status === 'On Track'
                  ? kpi.onTrackCount
                  : status === 'At Risk'
                    ? kpi.atRiskCount
                    : kpi.breachedCount;
            const pct = kpi.totalTickets > 0 ? Math.round((count / kpi.totalTickets) * 100) : 0;
            return (
              <div key={status} className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[status] }} />
                  {status}
                </span>
                <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                  {count} <span className="text-slate-400 font-normal">({pct}%)</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Category Breach Rate */}
      <div className="xl:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Breach Rate by Service Category
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Click any bar to filter the dashboard to that category
          </p>
        </div>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={categories}
              layout="vertical"
              margin={{ top: 0, right: 16, left: 10, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
              <XAxis
                type="number"
                tick={{ fill: axisColor, fontSize: 11 }}
                tickFormatter={(v) => `${v}%`}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="category"
                width={118}
                tick={{ fill: axisColor, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(val: number, _name, item) => [
                  `${val}% (${item.payload.breached}/${item.payload.total} tickets · ${item.payload.avgResolutionHours}h avg)`,
                  'Breach Rate',
                ]}
              />
              <Bar
                dataKey="breachRatePct"
                radius={[0, 6, 6, 0]}
                barSize={20}
                cursor="pointer"
                onClick={(entry) => {
                  if (entry?.category) onSelectCategory(entry.category);
                }}
              >
                {categories.map((cat) => (
                  <Cell
                    key={cat.category}
                    fill={cat.breachRatePct >= 22 ? '#E11D48' : cat.breachRatePct >= 14 ? '#D97706' : '#0D9488'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* City / Hub Performance Matrix */}
      <div className="xl:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Hub SLA Scorecard
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Ranked by SLA compliance (click a hub to drill down)
          </p>
        </div>
        <div className="space-y-3">
          {cities.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">No hub records in current view.</div>
          ) : (
            cities.map((c) => {
              const barColor =
                c.slaPct >= 88 ? 'bg-emerald-500' : c.slaPct >= 78 ? 'bg-amber-500' : 'bg-rose-500';
              return (
                <button
                  key={c.city}
                  type="button"
                  onClick={() => onSelectCity(c.city)}
                  className="block w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3 text-left hover:border-brand-300 dark:hover:border-brand-700 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-900 dark:text-white">{c.city}</span>
                    <div className="flex items-center gap-3 tabular-nums">
                      <span className="text-slate-500 dark:text-slate-400">
                        {c.total} tickets · {c.breached} breached
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">{c.slaPct}%</span>
                    </div>
                  </div>
                  <div className="mt-2 h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${Math.min(100, c.slaPct)}%` }} />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>Avg {c.avgResolutionHours}h resolution · {c.avgCsat > 0 ? `${c.avgCsat}★ CSAT` : 'No CSAT yet'}</span>
                    <span>{formatInr(c.revenueAtRiskInr)} at risk</span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
