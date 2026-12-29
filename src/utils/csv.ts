import type { Priority, ServiceTicket, SlaStatus } from '../types';

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function normalizeStatus(raw: string): SlaStatus {
  const v = raw.toLowerCase();
  if (v.includes('breach') || v.includes('miss') || v.includes('overdue')) return 'Breached';
  if (v.includes('risk') || v.includes('warn') || v.includes('escalat')) return 'At Risk';
  if (v.includes('resolv') || v.includes('clos') || v.includes('done') || v.includes('met')) return 'Resolved';
  return 'On Track';
}

function normalizePriority(raw: string): Priority {
  const v = raw.toLowerCase();
  if (v.includes('crit') || v.includes('p0') || v.includes('urgent')) return 'Critical';
  if (v.includes('high') || v.includes('p1')) return 'High';
  if (v.includes('low') || v.includes('p3')) return 'Low';
  return 'Medium';
}

export function parseTicketsCsv(csvText: string): { tickets: ServiceTicket[]; warnings: string[] } {
  const warnings: string[] = [];
  const lines = csvText
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw new Error('CSV must include a header row and at least one data row.');
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ''));

  const findCol = (aliases: string[]) =>
    headers.findIndex((h) => aliases.some((a) => h === a || h.includes(a)));

  const colId = findCol(['ticketid', 'orderid', 'id']);
  const colDate = findCol(['createdat', 'date', 'day', 'created']);
  const colCity = findCol(['city', 'hub', 'location', 'region']);
  const colCategory = findCol(['category', 'service', 'vertical', 'type']);
  const colPartner = findCol(['partner', 'agent', 'assignee', 'owner', 'tech']);
  const colCustomer = findCol(['customer', 'client', 'user']);
  const colIssue = findCol(['issue', 'subject', 'description', 'summary', 'title']);
  const colPriority = findCol(['priority', 'severity']);
  const colStatus = findCol(['status', 'slastatus', 'state']);
  const colTarget = findCol(['slatargethours', 'slatarget', 'target']);
  const colRes = findCol(['resolutionhours', 'resolution', 'hours', 'duration']);
  const colCsat = findCol(['csat', 'rating', 'score']);
  const colValue = findCol(['ordervalueinr', 'ordervalue', 'value', 'amount', 'revenue']);
  const colRoot = findCol(['rootcause', 'cause', 'reason']);

  const tickets: ServiceTicket[] = [];
  const today = new Date().toISOString().slice(0, 10);

  for (let i = 1; i < lines.length; i++) {
    const cells = splitCsvLine(lines[i]);
    if (cells.length === 1 && !cells[0]) continue;

    const get = (idx: number, fallback = '') => (idx >= 0 && cells[idx] !== undefined && cells[idx] !== '' ? cells[idx] : fallback);
    const num = (idx: number, fallback: number) => {
      const cleaned = get(idx).replace(/[₹$,\s]/g, '');
      const parsed = Number(cleaned);
      return Number.isFinite(parsed) ? parsed : fallback;
    };

    const rawDate = get(colDate, today);
    const dateValid = /^\d{4}-\d{2}-\d{2}$/.test(rawDate);
    if (colDate >= 0 && !dateValid) {
      warnings.push(`Row ${i + 1}: date "${rawDate}" normalized to ${today}.`);
    }

    const csatVal = colCsat >= 0 && cells[colCsat] !== '' ? num(colCsat, 0) : null;
    const status = normalizeStatus(get(colStatus, 'On Track'));
    const id = get(colId, `CSV-${(1000 + i).toString()}`);

    tickets.push({
      id,
      createdAt: dateValid ? rawDate : today,
      city: get(colCity, 'Unassigned'),
      category: get(colCategory, 'General Ops'),
      partner: get(colPartner, 'Ops Team'),
      customer: get(colCustomer, 'Customer'),
      issue: get(colIssue, 'Imported service log'),
      priority: normalizePriority(get(colPriority, 'Medium')),
      status,
      slaTargetHours: Math.max(1, num(colTarget, 6)),
      resolutionHours: Math.max(0.1, num(colRes, 4)),
      csat: csatVal !== null && csatVal > 0 ? Math.min(5, Math.max(1, csatVal)) : null,
      orderValueInr: Math.max(0, Math.round(num(colValue, 1200))),
      rootCause: get(colRoot, status === 'Breached' ? 'Pending root cause audit' : 'On-time resolution — no escalation'),
      notes: [
        {
          id: `${id}-imp`,
          timestamp: `${today} 00:00`,
          author: 'CSV Import',
          text: 'Imported into OpsPulse from custom CSV upload.',
        },
      ],
    });
  }

  if (tickets.length === 0) {
    throw new Error('No valid ticket rows were found in the uploaded CSV.');
  }

  return { tickets, warnings: warnings.slice(0, 5) };
}

function csvEscape(value: string | number | null): string {
  const s = value === null ? '' : String(value);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportTicketsToCsv(tickets: ServiceTicket[], filename = 'opspulse-export.csv'): void {
  const headers = [
    'ticket_id',
    'created_at',
    'city',
    'category',
    'partner',
    'customer',
    'issue',
    'priority',
    'status',
    'sla_target_hours',
    'resolution_hours',
    'csat',
    'order_value_inr',
    'root_cause',
  ];

  const rows = tickets.map((t) =>
    [
      t.id,
      t.createdAt,
      t.city,
      t.category,
      t.partner,
      t.customer,
      t.issue,
      t.priority,
      t.status,
      t.slaTargetHours,
      t.resolutionHours,
      t.csat,
      t.orderValueInr,
      t.rootCause,
    ]
      .map(csvEscape)
      .join(',')
  );

  const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
