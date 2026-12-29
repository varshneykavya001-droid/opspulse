import {
  Activity,
  BarChart3,
  FileText,
  ListChecks,
  Moon,
  Sun,
  Users,
  X,
  Upload,
  Plus,
} from 'lucide-react';
import type { ActiveView } from '../types';

interface SidebarProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  darkMode: boolean;
  onToggleDark: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenImport: () => void;
  onOpenNewTicket: () => void;
  breachedCount: number;
  atRiskCount: number;
}

const NAV_ITEMS: { id: ActiveView; label: string; icon: typeof BarChart3; description: string }[] = [
  { id: 'overview', label: 'Overview', icon: BarChart3, description: 'KPIs & trends' },
  { id: 'tickets', label: 'Tickets Queue', icon: ListChecks, description: 'SLA actions' },
  { id: 'partners', label: 'Partners', icon: Users, description: 'Leaderboard' },
  { id: 'briefing', label: 'Ops Briefing', icon: FileText, description: 'SOP report' },
];

export function Sidebar({
  activeView,
  onSelectView,
  darkMode,
  onToggleDark,
  mobileOpen,
  onCloseMobile,
  onOpenImport,
  onOpenNewTicket,
  breachedCount,
  atRiskCount,
}: SidebarProps) {
  const navContent = (
    <div className="flex h-full flex-col justify-between bg-white dark:bg-[#0F172A] border-r border-slate-200 dark:border-slate-800">
      <div>
        <div className="flex items-center justify-between px-5 py-5 border-b border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-700 text-white shadow-sm">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
                OpsPulse
              </div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                SLA Command Center
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-3 py-4 space-y-1">
          <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Workspace
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            const badge =
              item.id === 'tickets' && breachedCount + atRiskCount > 0
                ? breachedCount + atRiskCount
                : null;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectView(item.id);
                  onCloseMobile();
                }}
                className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-800 dark:bg-brand-900/30 dark:text-brand-200'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`h-[18px] w-[18px] ${
                      isActive
                        ? 'text-brand-700 dark:text-brand-200'
                        : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200'
                    }`}
                  />
                  <div>
                    <div className="text-sm font-semibold leading-tight">{item.label}</div>
                    <div className="text-[11px] text-slate-400 dark:text-slate-500 leading-tight mt-0.5">
                      {item.description}
                    </div>
                  </div>
                </div>
                {badge !== null && (
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                      breachedCount > 0
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="px-3 pt-2 space-y-2 border-t border-slate-100 dark:border-slate-800/80">
          <div className="px-3 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Quick Actions
          </div>
          <button
            type="button"
            onClick={() => {
              onOpenNewTicket();
              onCloseMobile();
            }}
            className="flex w-full items-center gap-2.5 rounded-xl bg-brand-700 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-800 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Log Service Ticket
          </button>
          <button
            type="button"
            onClick={() => {
              onOpenImport();
              onCloseMobile();
            }}
            className="flex w-full items-center gap-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Upload className="h-4 w-4 text-slate-500 dark:text-slate-400" />
            Import CSV Data
          </button>
        </div>
      </div>

      <div className="p-4 space-y-3 border-t border-slate-100 dark:border-slate-800/80">
        <button
          type="button"
          onClick={onToggleDark}
          className="flex w-full items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          <span>{darkMode ? 'Light Appearance' : 'Dark Appearance'}</span>
          {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-500" />}
        </button>

        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
          <div className="font-semibold text-slate-700 dark:text-slate-200">Built by Kavya Varshney</div>
          <div className="mt-1 flex flex-wrap gap-x-2 gap-y-0.5">
            <a
              href="https://kavyavarshneyportfolio.netlify.app"
              target="_blank"
              rel="noreferrer"
              className="text-brand-700 dark:text-brand-200 hover:underline font-medium"
            >
              Portfolio
            </a>
            <span>·</span>
            <a
              href="https://raibuslive.netlify.app"
              target="_blank"
              rel="noreferrer"
              className="text-brand-700 dark:text-brand-200 hover:underline font-medium"
            >
              RailBus Live
            </a>
            <span>·</span>
            <a
              href="https://www.linkedin.com/in/kavya-varshney-56456a331/"
              target="_blank"
              rel="noreferrer"
              className="text-brand-700 dark:text-brand-200 hover:underline font-medium"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:z-30 lg:flex lg:w-64 lg:flex-col">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]" onClick={onCloseMobile} />
          <div className="relative flex w-72 max-w-[85vw] flex-col">{navContent}</div>
        </div>
      )}
    </>
  );
}
