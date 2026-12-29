import { useMemo, useState } from 'react';
import { Check, Copy, Download, ShieldAlert } from 'lucide-react';
import type { ServiceTicket } from '../types';
import { generateOpsBriefingMarkdown } from '../utils/analytics';

interface OpsBriefingProps {
  tickets: ServiceTicket[];
  datasetLabel: string;
}

export function OpsBriefing({ tickets, datasetLabel }: OpsBriefingProps) {
  const [copied, setCopied] = useState(false);

  const { markdown, recommendations } = useMemo(
    () => generateOpsBriefingMarkdown(tickets, datasetLabel),
    [tickets, datasetLabel]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable on non-secure origins
    }
  };

  const handleDownload = () => {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `opspulse-briefing-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Automated Executive Ops Briefing
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Deterministic SOP summary generated live from your {tickets.length} filtered tickets — ready for daily standups or Slack/email.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied!' : 'Copy Markdown'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-800 transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              Download .md
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
          {recommendations.map((rec, i) => (
            <div
              key={i}
              className="flex items-start gap-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 p-3.5 text-xs"
            >
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-800 dark:bg-brand-900/40 dark:text-brand-200 font-bold tabular-nums">
                {i + 1}
              </div>
              <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{rec}</p>
            </div>
          ))}
          {recommendations.length === 0 && (
            <div className="col-span-full flex items-center gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 p-4 text-xs text-emerald-700 dark:text-emerald-300">
              <ShieldAlert className="h-4 w-4" />
              All tickets in this filter are healthy — no urgent SOP escalations detected.
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-5 text-slate-100 shadow-sm overflow-x-auto">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-3">
          Markdown Preview
        </div>
        <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-200">
          {markdown}
        </pre>
      </div>
    </div>
  );
}
