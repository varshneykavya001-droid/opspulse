import type {
  CategoryMetric,
  CityMetric,
  DailyTrendPoint,
  FilterState,
  KpiSummary,
  PartnerMetric,
  ServiceTicket,
} from '../types';

export function filterTickets(tickets: ServiceTicket[], filters: FilterState): ServiceTicket[] {
  const query = filters.search.trim().toLowerCase();

  let maxDateMs = 0;
  if (filters.dateWindow !== 'all' && tickets.length > 0) {
    for (const t of tickets) {
      const ms = Date.parse(`${t.createdAt}T00:00:00Z`);
      if (!Number.isNaN(ms) && ms > maxDateMs) maxDateMs = ms;
    }
  }
  const windowDays = filters.dateWindow === '7d' ? 6 : filters.dateWindow === '14d' ? 13 : 0;

  return tickets.filter((t) => {
    if (filters.city !== 'All' && t.city !== filters.city) return false;
    if (filters.category !== 'All' && t.category !== filters.category) return false;
    if (filters.status !== 'All' && t.status !== filters.status) return false;
    if (filters.priority !== 'All' && t.priority !== filters.priority) return false;

    if (windowDays > 0 && maxDateMs > 0) {
      const ms = Date.parse(`${t.createdAt}T00:00:00Z`);
      if (!Number.isNaN(ms)) {
        const diffDays = (maxDateMs - ms) / (1000 * 60 * 60 * 24);
        if (diffDays > windowDays) return false;
      }
    }

    if (query) {
      const haystack = `${t.id} ${t.city} ${t.category} ${t.partner} ${t.customer} ${t.issue} ${t.rootCause}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

export function computeKpis(tickets: ServiceTicket[]): KpiSummary {
  const totalTickets = tickets.length;
  if (totalTickets === 0) {
    return {
      totalTickets: 0,
      resolvedCount: 0,
      breachedCount: 0,
      atRiskCount: 0,
      onTrackCount: 0,
      slaCompliancePct: 0,
      avgResolutionHours: 0,
      avgCsat: 0,
      revenueAtRiskInr: 0,
      activePartners: 0,
    };
  }

  let resolvedCount = 0;
  let breachedCount = 0;
  let atRiskCount = 0;
  let onTrackCount = 0;
  let totalResHours = 0;
  let csatSum = 0;
  let csatCount = 0;
  let revenueAtRiskInr = 0;
  const partners = new Set<string>();

  for (const t of tickets) {
    partners.add(t.partner);
    totalResHours += t.resolutionHours;
    if (t.status === 'Resolved') resolvedCount++;
    else if (t.status === 'Breached') {
      breachedCount++;
      revenueAtRiskInr += t.orderValueInr;
    } else if (t.status === 'At Risk') {
      atRiskCount++;
      revenueAtRiskInr += t.orderValueInr;
    } else {
      onTrackCount++;
    }
    if (t.csat !== null) {
      csatSum += t.csat;
      csatCount++;
    }
  }

  const slaCompliancePct = Number((((totalTickets - breachedCount) / totalTickets) * 100).toFixed(1));
  const avgResolutionHours = Number((totalResHours / totalTickets).toFixed(1));
  const avgCsat = csatCount > 0 ? Number((csatSum / csatCount).toFixed(2)) : 0;

  return {
    totalTickets,
    resolvedCount,
    breachedCount,
    atRiskCount,
    onTrackCount,
    slaCompliancePct,
    avgResolutionHours,
    avgCsat,
    revenueAtRiskInr,
    activePartners: partners.size,
  };
}

export function computeDailyTrends(tickets: ServiceTicket[]): DailyTrendPoint[] {
  const byDate = new Map<string, { total: number; breached: number; resolved: number }>();
  for (const t of tickets) {
    const entry = byDate.get(t.createdAt) ?? { total: 0, breached: 0, resolved: 0 };
    entry.total++;
    if (t.status === 'Breached') entry.breached++;
    if (t.status === 'Resolved') entry.resolved++;
    byDate.set(t.createdAt, entry);
  }

  return Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, stats]) => {
      const parsed = new Date(`${date}T00:00:00Z`);
      const label = Number.isNaN(parsed.getTime())
        ? date
        : parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
      return {
        date,
        label,
        total: stats.total,
        breached: stats.breached,
        resolved: stats.resolved,
        slaPct: Number((((stats.total - stats.breached) / stats.total) * 100).toFixed(1)),
      };
    });
}

export function computeCategoryMetrics(tickets: ServiceTicket[]): CategoryMetric[] {
  const map = new Map<string, { total: number; breached: number; resHours: number }>();
  for (const t of tickets) {
    const entry = map.get(t.category) ?? { total: 0, breached: 0, resHours: 0 };
    entry.total++;
    entry.resHours += t.resolutionHours;
    if (t.status === 'Breached') entry.breached++;
    map.set(t.category, entry);
  }

  return Array.from(map.entries())
    .map(([category, s]) => ({
      category,
      total: s.total,
      breached: s.breached,
      breachRatePct: Number(((s.breached / s.total) * 100).toFixed(1)),
      avgResolutionHours: Number((s.resHours / s.total).toFixed(1)),
      slaPct: Number((((s.total - s.breached) / s.total) * 100).toFixed(1)),
    }))
    .sort((a, b) => b.breachRatePct - a.breachRatePct);
}

export function computeCityMetrics(tickets: ServiceTicket[]): CityMetric[] {
  const map = new Map<
    string,
    {
      total: number;
      resolved: number;
      breached: number;
      atRisk: number;
      resHours: number;
      csatSum: number;
      csatCount: number;
      riskInr: number;
    }
  >();

  for (const t of tickets) {
    const entry = map.get(t.city) ?? {
      total: 0,
      resolved: 0,
      breached: 0,
      atRisk: 0,
      resHours: 0,
      csatSum: 0,
      csatCount: 0,
      riskInr: 0,
    };
    entry.total++;
    entry.resHours += t.resolutionHours;
    if (t.status === 'Resolved') entry.resolved++;
    if (t.status === 'Breached') {
      entry.breached++;
      entry.riskInr += t.orderValueInr;
    }
    if (t.status === 'At Risk') {
      entry.atRisk++;
      entry.riskInr += t.orderValueInr;
    }
    if (t.csat !== null) {
      entry.csatSum += t.csat;
      entry.csatCount++;
    }
    map.set(t.city, entry);
  }

  return Array.from(map.entries())
    .map(([city, s]) => ({
      city,
      total: s.total,
      resolved: s.resolved,
      breached: s.breached,
      atRisk: s.atRisk,
      slaPct: Number((((s.total - s.breached) / s.total) * 100).toFixed(1)),
      avgResolutionHours: Number((s.resHours / s.total).toFixed(1)),
      avgCsat: s.csatCount > 0 ? Number((s.csatSum / s.csatCount).toFixed(2)) : 0,
      revenueAtRiskInr: s.riskInr,
    }))
    .sort((a, b) => a.slaPct - b.slaPct);
}

export function computePartnerMetrics(tickets: ServiceTicket[]): PartnerMetric[] {
  const map = new Map<
    string,
    {
      tickets: number;
      resolved: number;
      breached: number;
      atRisk: number;
      resHours: number;
      csatSum: number;
      csatCount: number;
      revenueInr: number;
      cityCounts: Record<string, number>;
      catCounts: Record<string, number>;
    }
  >();

  for (const t of tickets) {
    const entry = map.get(t.partner) ?? {
      tickets: 0,
      resolved: 0,
      breached: 0,
      atRisk: 0,
      resHours: 0,
      csatSum: 0,
      csatCount: 0,
      revenueInr: 0,
      cityCounts: {},
      catCounts: {},
    };
    entry.tickets++;
    entry.resHours += t.resolutionHours;
    entry.revenueInr += t.orderValueInr;
    entry.cityCounts[t.city] = (entry.cityCounts[t.city] ?? 0) + 1;
    entry.catCounts[t.category] = (entry.catCounts[t.category] ?? 0) + 1;
    if (t.status === 'Resolved') entry.resolved++;
    if (t.status === 'Breached') entry.breached++;
    if (t.status === 'At Risk') entry.atRisk++;
    if (t.csat !== null) {
      entry.csatSum += t.csat;
      entry.csatCount++;
    }
    map.set(t.partner, entry);
  }

  const mode = (counts: Record<string, number>) =>
    Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—';

  return Array.from(map.entries())
    .map(([partner, s]) => {
      const slaPct = Number((((s.tickets - s.breached) / s.tickets) * 100).toFixed(1));
      const riskTier: PartnerMetric['riskTier'] =
        slaPct >= 92 ? 'Top Performer' : slaPct >= 82 ? 'Healthy' : slaPct >= 70 ? 'Watchlist' : 'Critical';
      return {
        partner,
        primaryCity: mode(s.cityCounts),
        primaryCategory: mode(s.catCounts),
        tickets: s.tickets,
        resolved: s.resolved,
        breached: s.breached,
        atRisk: s.atRisk,
        slaPct,
        avgResolutionHours: Number((s.resHours / s.tickets).toFixed(1)),
        avgCsat: s.csatCount > 0 ? Number((s.csatSum / s.csatCount).toFixed(2)) : 0,
        revenueInr: s.revenueInr,
        riskTier,
      };
    })
    .sort((a, b) => b.slaPct - a.slaPct || b.tickets - a.tickets);
}

export function generateOpsBriefingMarkdown(
  tickets: ServiceTicket[],
  datasetLabel: string
): { markdown: string; recommendations: string[] } {
  const kpi = computeKpis(tickets);
  const cities = computeCityMetrics(tickets);
  const categories = computeCategoryMetrics(tickets);
  const partners = computePartnerMetrics(tickets);

  const worstCity = cities[0];
  const bestCity = cities[cities.length - 1];
  const worstCategory = categories[0];
  const watchlistPartners = partners.filter((p) => p.riskTier === 'Critical' || p.riskTier === 'Watchlist');

  const rootCauseCounts = new Map<string, number>();
  for (const t of tickets) {
    if (t.status === 'Breached' || t.status === 'At Risk') {
      rootCauseCounts.set(t.rootCause, (rootCauseCounts.get(t.rootCause) ?? 0) + 1);
    }
  }
  const topRootCauses = Array.from(rootCauseCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  const recommendations: string[] = [];
  if (worstCity) {
    recommendations.push(
      `Prioritize SLA audit in ${worstCity.city} (${worstCity.slaPct}% compliance, ${worstCity.breached} breaches, ₹${worstCity.revenueAtRiskInr.toLocaleString('en-IN')} at risk).`
    );
  }
  if (worstCategory) {
    recommendations.push(
      `Pre-position fast-moving spares & cross-trained partners for ${worstCategory.category} (${worstCategory.breachRatePct}% breach rate, ${worstCategory.avgResolutionHours}h avg resolution).`
    );
  }
  if (topRootCauses[0]) {
    recommendations.push(
      `Target primary bottleneck "${topRootCauses[0][0]}" (${topRootCauses[0][1]} active/breached tickets) with a daily standup check.`
    );
  }
  if (watchlistPartners.length > 0) {
    recommendations.push(
      `Coach ${watchlistPartners.length} partner(s) on Watchlist/Critical tier — starting with ${watchlistPartners[watchlistPartners.length - 1].partner} (${watchlistPartners[watchlistPartners.length - 1].slaPct}% SLA).`
    );
  }

  const lines = [
    `# OpsPulse Executive Operations Briefing`,
    `**Dataset:** ${datasetLabel}  |  **Generated:** ${new Date().toISOString().slice(0, 10)}`,
    ``,
    `## Snapshot KPIs`,
    `- **Total Tickets:** ${kpi.totalTickets}`,
    `- **SLA Compliance:** ${kpi.slaCompliancePct}% (Target: 90.0%)`,
    `- **Avg Resolution Time:** ${kpi.avgResolutionHours} hrs`,
    `- **Average CSAT:** ${kpi.avgCsat > 0 ? `${kpi.avgCsat} / 5.0` : 'N/A'}`,
    `- **Breached / At Risk:** ${kpi.breachedCount} breached · ${kpi.atRiskCount} at risk`,
    `- **Order Value at Risk:** ₹${kpi.revenueAtRiskInr.toLocaleString('en-IN')}`,
    ``,
    `## Hub Performance Highlights`,
    worstCity ? `- **Needs Attention:** ${worstCity.city} — ${worstCity.slaPct}% SLA (${worstCity.breached} breached)` : '- No hub data',
    bestCity ? `- **Top Performing Hub:** ${bestCity.city} — ${bestCity.slaPct}% SLA (${bestCity.avgCsat}/5 CSAT)` : '',
    ``,
    `## Top Bottleneck Root Causes`,
    ...(topRootCauses.length > 0
      ? topRootCauses.map(([cause, count], idx) => `${idx + 1}. **${cause}** — ${count} impacted tickets`)
      : ['- No breached or at-risk tickets in the current filter window.']),
    ``,
    `## Recommended SOP Actions`,
    ...recommendations.map((rec, idx) => `${idx + 1}. ${rec}`),
  ].filter(Boolean);

  return { markdown: lines.join('\n'), recommendations };
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
