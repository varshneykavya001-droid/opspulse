import { useRef, useState } from 'react';
import { Download, FileSpreadsheet, UploadCloud, X, AlertCircle } from 'lucide-react';
import type { ServiceTicket } from '../types';
import { parseTicketsCsv } from '../utils/csv';

interface CsvImportModalProps {
  open: boolean;
  onClose: () => void;
  onImport: (tickets: ServiceTicket[], label: string, warnings: string[]) => void;
}

const SAMPLE_CSV = `ticket_id,created_at,city,category,partner,customer,issue,priority,status,sla_target_hours,resolution_hours,csat,order_value_inr,root_cause
OPS-9001,2026-12-28,Gurugram,Appliance Repair,Aarav Sharma,Riya Bansal,AC cooling drop post service,High,Breached,4,5.8,2.9,2200,Spare part stockout at local hub
OPS-9002,2026-12-28,Noida,Home Cleaning,Priya Nair,Aditya Mishra,Kitchen deep clean follow-up,Medium,Resolved,8,4.2,4.8,2600,On-time resolution — no escalation
OPS-9003,2026-12-29,Delhi NCR,Electrical,Deepak Rawat,Tanvi Arora,MCB tripping under load,Critical,At Risk,2,1.8,3.9,1400,Peak-hour partner capacity crunch`;

export function CsvImportModal({ open, onClose, onImport }: CsvImportModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const processFile = async (file: File) => {
    setError(null);
    try {
      const text = await file.text();
      const { tickets, warnings } = parseTicketsCsv(text);
      onImport(tickets, file.name, warnings);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to parse CSV file.');
    }
  };

  const downloadTemplate = () => {
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'opspulse-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Import CSV Operations Data</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Runs 100% locally in your browser — nothing leaves your device</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close import modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) void processFile(file);
            }}
            onClick={() => inputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
              dragging
                ? 'border-brand-600 bg-brand-50/70 dark:bg-brand-900/20'
                : 'border-slate-200 dark:border-slate-700 hover:border-brand-500 hover:bg-slate-50 dark:hover:bg-slate-900/60'
            }`}
          >
            <UploadCloud className="h-9 w-9 text-brand-600 dark:text-brand-200 mb-3" />
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              Drop a CSV file here, or click to browse
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Smart header matching supports ticket_id, hub/city, category, partner, status, resolution_hours, csat &amp; more.
            </div>
            <input
              ref={inputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void processFile(file);
                e.target.value = '';
              }}
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 p-3 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 px-3.5 py-2.5 text-xs">
            <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300 font-medium">
              <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
              Need a sample CSV format?
            </span>
            <button
              type="button"
              onClick={downloadTemplate}
              className="inline-flex items-center gap-1 font-semibold text-brand-700 dark:text-brand-200 hover:underline"
            >
              <Download className="h-3.5 w-3.5" /> Template
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
