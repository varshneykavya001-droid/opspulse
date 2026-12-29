export type City = 'Gurugram' | 'Noida' | 'Delhi NCR' | 'Jaipur' | 'Aligarh';

export type Category =
  | 'Appliance Repair'
  | 'Home Cleaning'
  | 'Plumbing'
  | 'Electrical'
  | 'Salon & Wellness';

export type SlaStatus = 'On Track' | 'At Risk' | 'Breached' | 'Resolved';

export type Priority = 'Critical' | 'High' | 'Medium' | 'Low';

export interface TicketNote {
  id: string;
  timestamp: string;
  author: string;
  text: string;
}

export interface ServiceTicket {
  id: string;
  createdAt: string; // YYYY-MM-DD
  city: City | string;
  category: Category | string;
  partner: string;
  customer: string;
  issue: string;
  priority: Priority;
  status: SlaStatus;
  slaTargetHours: number;
  resolutionHours: number;
  csat: number | null; // 1-5
  orderValueInr: number;
  rootCause: string;
  notes: TicketNote[];
}

export interface FilterState {
  search: string;
  city: string;
  category: string;
  status: string;
  priority: string;
  dateWindow: 'all' | '7d' | '14d';
}

export interface KpiSummary {
  totalTickets: number;
  resolvedCount: number;
  breachedCount: number;
  atRiskCount: number;
  onTrackCount: number;
  slaCompliancePct: number;
  avgResolutionHours: number;
  avgCsat: number;
  revenueAtRiskInr: number;
  activePartners: number;
}

export interface DailyTrendPoint {
  date: string;
  label: string;
  total: number;
  breached: number;
  resolved: number;
  slaPct: number;
}

export interface CategoryMetric {
  category: string;
  total: number;
  breached: number;
  breachRatePct: number;
  avgResolutionHours: number;
  slaPct: number;
}

export interface CityMetric {
  city: string;
  total: number;
  resolved: number;
  breached: number;
  atRisk: number;
  slaPct: number;
  avgResolutionHours: number;
  avgCsat: number;
  revenueAtRiskInr: number;
}

export interface PartnerMetric {
  partner: string;
  primaryCity: string;
  primaryCategory: string;
  tickets: number;
  resolved: number;
  breached: number;
  atRisk: number;
  slaPct: number;
  avgResolutionHours: number;
  avgCsat: number;
  revenueInr: number;
  riskTier: 'Top Performer' | 'Healthy' | 'Watchlist' | 'Critical';
}

export type ActiveView = 'overview' | 'tickets' | 'partners' | 'briefing';
