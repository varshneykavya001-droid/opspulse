import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  IndianRupee,
  Menu,
  Plus,
  RotateCcw,
  Star,
  Upload,
} from 'lucide-react';
import { ChartsGrid } from './components/ChartsGrid';
import { CsvImportModal } from './components/CsvImportModal';
import { FilterBar } from './components/FilterBar';
import { KpiCard } from './components/KpiCard';
import { NewTicketModal } from './components/NewTicketModal';
import { OpsBriefing } from './components/OpsBriefing';
import { PartnerTable } from './components/PartnerTable';
import { Sidebar } from './components/Sidebar';
import { TicketDrawer } from './components/TicketDrawer';
import { TicketTable } from './components/TicketTable';
import { DEFAULT_FILTERS, generateSeedTickets } from './data/seedData';
import type { ActiveView, FilterState, ServiceTicket, SlaStatus } from './types';
import {
  computeCategoryMetrics,
  computeCityMetrics,
  computeDailyTrends,
  computeKpis,
  computePartnerMetrics,
  filterTickets,
  formatInr,
} from './utils/analytics';
import { exportTicketsToCsv } from './utils/csv';

const STORAGE_KEY_TICKETS = 'opspulse_tickets_v1';
const STORAGE_KEY_LABEL = 'opspulse_dataset_label_v1';
const STORAGE_KEY_THEME = 'opspulse_theme_v1';

const VIEW_TITLES: Record<ActiveView, { title: string; subtitle: string }> = {
  overview: {
    title: 'Operations Overview',
    subtitle: 'Real-time SLA compliance, bottleneck detection & hub performance',
  },
  tickets: {
    title: 'Service Tickets Queue',
    subtitle: 'Inspect root causes, update ticket status & maintain escalation notes',
  },
  partners: {
    title: 'Partner SLA Leaderboard',
    subtitle: 'Tiered SLA accountability across active field partners & hubs',
  },
  briefing: {
    title: 'Executive Ops Briefing',
    subtitle: 'Auto-generated Markdown SOP summary & action recommendations',
  },
};

export default function App() {
  const [tickets, setTickets] = useState<ServiceTicket[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_TICKETS);
      if (saved) {
        const parsed = JSON.parse(saved) as ServiceTicket[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to demo seed
    }
    return generateSeedTickets();
  });

  const [datasetLabel, setDatasetLabel] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_LABEL) || 'Interactive Demo Dataset';
    } catch {
      return 'Interactive Demo Dataset';
    }
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_THEME) === 'dark';
    } catch {
      return false;
    }
  });

  const [activeView, setActiveView] = useState<ActiveView>('overview');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [newTicketOpen, setNewTicketOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem(STORAGE_KEY_THEME, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TICKETS, JSON.stringify(tickets));
      localStorage.setItem(STORAGE_KEY_LABEL, datasetLabel);
    } catch {
      // Ignore quota errors
    }
  }, [tickets, datasetLabel]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 3200);
  };

  const cities = useMemo(
    () => Array.from(new Set(tickets.map((t) => t.city))).sort(),
    [tickets]
  );
  const categories = useMemo(
    () => Array.from(new Set(tickets.map((t) => t.category))).sort(),
    [tickets]
  );

  const filteredTickets = useMemo(() => filterTickets(tickets, filters), [tickets, filters]);
  const kpi = useMemo(() => computeKpis(filteredTickets), [filteredTickets]);
  const trends = useMemo(() => computeDailyTrends(filteredTickets), [filteredTickets]);
  const categoryMetrics = useMemo(() => computeCategoryMetrics(filteredTickets), [filteredTickets]);
  const cityMetrics = useMemo(() => computeCityMetrics(filteredTickets), [filteredTickets]);
  const partnerMetrics = useMemo(() => computePartnerMetrics(filteredTickets), [filteredTickets]);

  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedTicketId) ?? null,
    [tickets, selectedTicketId]
  );

  const nextIdNumber = useMemo(() => {
    let maxNum = 4920;
    for (const t of tickets) {
      const m = t.id.match(/(\d+)$/);
      if (m) maxNum = Math.max(maxNum, Number(m[1]));
    }
    return maxNum + 1;
  }, [tickets]);

  const handleUpdateStatus = (id: string, status: SlaStatus) => {
    const stamp = `${new Date().toISOString().slice(0, 10)} ${new Date().toTimeString().slice(0, 5)}`;
    setTickets((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              status,
              csat: status === 'Resolved' && t.csat === null ? 4.5 : t.csat,
              notes: [
                ...t.notes,
                {
                  id: `${id}-${Date.now()}`,
                  timestamp: stamp,
                  author: 'Operations Lead',
                  text: `Status updated to "${status}".`,
                },
              ],
            }
          : t
      )
    );
    showToast(`${id} marked as ${status}`);
  };

  const handleAddNote = (id: string, text: string) => {
    const stamp = `${new Date().toISOString().slice(0, 10)} ${new Date().toTimeString().slice(0, 5)}`;
    setTickets((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              notes: [
                ...t.notes,
                { id: `${id}-${Date.now()}`, timestamp: stamp, author: 'Operations Lead', text },
              ],
            }
          : t
      )
    );
    showToast(`Note added to ${id}`);
  };

  const handleDeleteTicket = (id: string) => {
    setTickets((prev) => prev.filter((t) => t.id !== id));
    setSelectedTicketId(null);
    showToast(`Removed ticket ${id}`);
  };

  const handleCreateTicket = (ticket: ServiceTicket) => {
    setTickets((prev) => [ticket, ...prev]);
    showToast(`Created ${ticket.id} (${ticket.city})`);
  };

  const handleImportCsv = (imported: ServiceTicket[], label: string, warnings: string[]) => {
    setTickets(imported);
    setDatasetLabel(`CSV: ${label}`);
    setFilters(DEFAULT_FILTERS);
    showToast(
      warnings.length > 0
        ? `Loaded ${imported.length} rows (${warnings.length} date warning(s))`
        : `Loaded ${imported.length} rows from ${label}`
    );
  };

  const handleResetDemo = () => {
    setTickets(generateSeedTickets());
    setDatasetLabel('Interactive Demo Dataset');
    setFilters(DEFAULT_FILTERS);
    setSelectedTicketId(null);
    showToast('Demo dataset restored (120 tickets)');
  };

  const isCustomData = datasetLabel !== 'Interactive Demo Dataset';
  const viewMeta = VIEW_TITLES[activeView];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090D16] text-slate-900 dark:text-slate-100">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((d) => !d)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onOpenImport={() => setImportOpen(true)}
        onOpenNewTicket={() => setNewTicketOpen(true)}
        breachedCount={kpi.breachedCount}
        atRiskCount={kpi.atRiskCount}
      />

      <div className="lg:pl-64 flex min-h-screen flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-[#0F172A]/90 backdrop-blur px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-xl border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white truncate">
                  {viewMeta.title}
                </h1>
                <span className="inline-flex items-center rounded-full bg-brand-50 dark:bg-brand-900/40 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700 dark:text-brand-200 ring-1 ring-inset ring-brand-600/20">
                  {datasetLabel}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {viewMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isCustomData && (
              <button
                type="button"
                onClick={handleResetDemo}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Demo
              </button>
            )}
            <button
              type="button"
              onClick={() => setImportOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              <Upload className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Upload CSV</span>
            </button>
            <button
              type="button"
              onClick={() => {
                exportTicketsToCsv(filteredTickets);
                showToast(`Exported ${filteredTickets.length} rows to CSV`);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setNewTicketOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-brand-800 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Ticket</span>
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 space-y-5 max-w-[1440px] w-full mx-auto">
          <FilterBar
            filters={filters}
            onChange={setFilters}
            onReset={() => setFilters(DEFAULT_FILTERS)}
            cities={cities}
            categories={categories}
            resultCount={filteredTickets.length}
            totalCount={tickets.length}
          />

          {/* KPI Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="SLA Compliance Rate"
              value={`${kpi.slaCompliancePct}%`}
              subtext={`${kpi.totalTickets - kpi.breachedCount} of ${kpi.totalTickets} within SLA`}
              badge={kpi.slaCompliancePct >= 90 ? 'On Target' : `-${(90 - kpi.slaCompliancePct).toFixed(1)}% vs 90%`}
              tone={kpi.slaCompliancePct >= 90 ? 'emerald' : kpi.slaCompliancePct >= 80 ? 'amber' : 'rose'}
              icon={<CheckCircle2 className="h-5 w-5" />}
            />
            <KpiCard
              label="Breached / At Risk"
              value={`${kpi.breachedCount} / ${kpi.atRiskCount}`}
              subtext={`${kpi.onTrackCount} on track · ${kpi.resolvedCount} resolved`}
              badge={kpi.breachedCount > 0 ? 'Action Needed' : 'Clear'}
              tone={kpi.breachedCount > 0 ? 'rose' : 'emerald'}
              icon={<AlertTriangle className="h-5 w-5" />}
            />
            <KpiCard
              label="Avg Resolution & CSAT"
              value={`${kpi.avgResolutionHours}h`}
              subtext={`${kpi.activePartners} active field partners`}
              badge={kpi.avgCsat > 0 ? `${kpi.avgCsat}★ CSAT` : 'No CSAT'}
              tone="brand"
              icon={kpi.avgCsat >= 4 ? <Star className="h-5 w-5" /> : <Clock className="h-5 w-5" />}
            />
            <KpiCard
              label="Order Value at Risk"
              value={formatInr(kpi.revenueAtRiskInr)}
              subtext="Across breached & at-risk orders"
              badge={`${kpi.breachedCount + kpi.atRiskCount} open risk`}
              tone={kpi.revenueAtRiskInr > 0 ? 'amber' : 'emerald'}
              icon={<IndianRupee className="h-5 w-5" />}
            />
          </div>

          {activeView === 'overview' && (
            <>
              <ChartsGrid
                trends={trends}
                categories={categoryMetrics}
                cities={cityMetrics}
                kpi={kpi}
                darkMode={darkMode}
                onSelectCity={(city) =>
                  setFilters((f) => ({ ...f, city: f.city === city ? 'All' : city }))
                }
                onSelectCategory={(category) =>
                  setFilters((f) => ({ ...f, category: f.category === category ? 'All' : category }))
                }
              />
              <TicketTable
                tickets={filteredTickets}
                onSelectTicket={(t) => setSelectedTicketId(t.id)}
                compact
              />
            </>
          )}

          {activeView === 'tickets' && (
            <TicketTable
              tickets={filteredTickets}
              onSelectTicket={(t) => setSelectedTicketId(t.id)}
            />
          )}

          {activeView === 'partners' && <PartnerTable partners={partnerMetrics} />}

          {activeView === 'briefing' && (
            <OpsBriefing tickets={filteredTickets} datasetLabel={datasetLabel} />
          )}
        </main>

        <footer className="border-t border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-6 lg:px-8 py-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2">
            <span>
              OpsPulse uses simulated service-ops logs by default so anyone can test workflows safely; upload your own CSV anytime (processed 100% locally in-browser).
            </span>
            <span className="font-medium text-slate-700 dark:text-slate-300">
              Kavya Varshney · Operations &amp; Tech Builder
            </span>
          </div>
        </footer>
      </div>

      <TicketDrawer
        ticket={selectedTicket}
        onClose={() => setSelectedTicketId(null)}
        onUpdateStatus={handleUpdateStatus}
        onAddNote={handleAddNote}
        onDelete={handleDeleteTicket}
      />

      <NewTicketModal
        open={newTicketOpen}
        onClose={() => setNewTicketOpen(false)}
        onCreate={handleCreateTicket}
        cities={cities}
        categories={categories}
        nextIdNumber={nextIdNumber}
      />

      <CsvImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={handleImportCsv}
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-slate-900 dark:bg-white px-4 py-2.5 text-xs font-semibold text-white dark:text-slate-900 shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
