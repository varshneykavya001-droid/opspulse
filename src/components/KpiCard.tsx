import type { ReactNode } from 'react';

interface KpiCardProps {
  label: string;
  value: string;
  subtext: string;
  icon: ReactNode;
  tone?: 'brand' | 'emerald' | 'amber' | 'rose' | 'slate';
  badge?: string;
}

const TONE_MAP = {
  brand: {
    bar: 'bg-brand-600',
    iconBg: 'bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-200',
    badge: 'bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-200',
  },
  emerald: {
    bar: 'bg-emerald-500',
    iconBg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  },
  amber: {
    bar: 'bg-amber-500',
    iconBg: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
    badge: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  },
  rose: {
    bar: 'bg-rose-500',
    iconBg: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
    badge: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
  },
  slate: {
    bar: 'bg-slate-400',
    iconBg: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
    badge: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  },
};

export function KpiCard({ label, value, subtext, icon, tone = 'brand', badge }: KpiCardProps) {
  const styles = TONE_MAP[tone];
  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-shadow hover:shadow-md">
      <div className={`absolute inset-x-0 top-0 h-[3px] ${styles.bar}`} />
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</div>
          <div className="mt-1.5 text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
            {value}
          </div>
        </div>
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${styles.iconBg}`}>
          {icon}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5">
        <span className="text-[11px] leading-snug text-slate-500 dark:text-slate-400">{subtext}</span>
        {badge && (
          <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums ${styles.badge}`}>
            {badge}
          </span>
        )}
      </div>
    </div>
  );
}
