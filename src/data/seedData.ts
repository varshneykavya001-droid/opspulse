import type { City, Category, Priority, ServiceTicket, SlaStatus } from '../types';

// Deterministic pseudo-random generator so the demo dataset is stable on reload.
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CITIES: City[] = ['Gurugram', 'Noida', 'Delhi NCR', 'Jaipur', 'Aligarh'];
const CITY_WEIGHTS = [0.28, 0.24, 0.22, 0.16, 0.1];

const CATEGORIES: Category[] = [
  'Appliance Repair',
  'Home Cleaning',
  'Plumbing',
  'Electrical',
  'Salon & Wellness',
];

const PARTNERS_BY_CITY: Record<City, string[]> = {
  Gurugram: ['Aarav Sharma', 'Vikram Yadav', 'Neha Verma', 'Rohan Malhotra'],
  Noida: ['Ankit Gupta', 'Priya Nair', 'Sandeep Kumar', 'Karan Mehta'],
  'Delhi NCR': ['Deepak Rawat', 'Shweta Joshi', 'Arjun Kapoor', 'Manish Tiwari'],
  Jaipur: ['Harsh Rathore', 'Pooja Agarwal', 'Nikhil Jain'],
  Aligarh: ['Rahul Varshney', 'Sumit Saxena', 'Amit Chaudhary'],
};

const ISSUES_BY_CATEGORY: Record<Category, string[]> = {
  'Appliance Repair': [
    'Split AC not cooling post gas refill',
    'Washing machine drum noise escalation',
    'Microwave touch panel unresponsive',
    'RO purifier membrane leakage',
  ],
  'Home Cleaning': [
    'Deep kitchen degreasing rework request',
    'Sofa shampooing delayed check-in',
    'Bathroom tile descaling incomplete',
    'Full home sanitization slot reschedule',
  ],
  Plumbing: [
    'Concealed pipe seepage follow-up',
    'Mixer tap cartridge replacement pending',
    'Overhead tank float valve overflow',
    'Kitchen sink trap blockage revisit',
  ],
  Electrical: [
    'MCB tripping repeatedly under AC load',
    'Inverter changeover wiring fault',
    'Geyser thermostat replacement delay',
    'Modular switchboard short-circuit audit',
  ],
  'Salon & Wellness': [
    'Partner arrival delayed past grace window',
    'Bridal trial kit inventory mismatch',
    'Appointment re-assignment requested',
    'Post-service hygiene checklist incomplete',
  ],
};

const CUSTOMERS = [
  'Riya Bansal',
  'Aditya Mishra',
  'Meera Kulkarni',
  'Siddharth Jain',
  'Tanvi Arora',
  'Gaurav Srivastava',
  'Ananya Singh',
  'Kunal Khanna',
  'Nidhi Sethi',
  'Pranav Goel',
  'Shruti Tandon',
  'Vivek Dubey',
  'Ishita Roy',
  'Harshit Pandey',
  'Kavita Mehra',
  'Tushar Chauhan',
];

const ROOT_CAUSES = [
  'Spare part stockout at local hub',
  'Peak-hour partner capacity crunch',
  'Traffic corridor delay & rescheduling',
  'Incomplete customer access details',
  'First-time fix miss requiring revisit',
  'SOP handoff gap between shift leads',
  'On-time resolution — no escalation',
];

const TARGET_HOURS: Record<Priority, number> = {
  Critical: 2,
  High: 4,
  Medium: 8,
  Low: 16,
};

const VALUE_RANGE: Record<Category, [number, number]> = {
  'Appliance Repair': [900, 3800],
  'Home Cleaning': [1200, 4500],
  Plumbing: [500, 2200],
  Electrical: [600, 2600],
  'Salon & Wellness': [1100, 3600],
};

function pickWeighted<T>(rng: () => number, items: T[], weights: number[]): T {
  const r = rng();
  let sum = 0;
  for (let i = 0; i < items.length; i++) {
    sum += weights[i];
    if (r <= sum) return items[i];
  }
  return items[items.length - 1];
}

function formatDateOffset(baseIso: string, daysAgo: number): string {
  const d = new Date(`${baseIso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

export function generateSeedTickets(): ServiceTicket[] {
  const rng = mulberry32(20261229);
  const baseDate = '2026-12-29';
  const tickets: ServiceTicket[] = [];

  for (let i = 0; i < 120; i++) {
    const id = `OPS-${(4800 + i).toString()}`;
    // Skew slightly toward recent days for realistic operational load
    const dayBucket = rng();
    const daysAgo = dayBucket < 0.56 ? Math.floor(rng() * 7) : 7 + Math.floor(rng() * 7);
    const createdAt = formatDateOffset(baseDate, daysAgo);

    const city = pickWeighted(rng, CITIES, CITY_WEIGHTS);
    const category = CATEGORIES[Math.floor(rng() * CATEGORIES.length)];
    const partnerPool = PARTNERS_BY_CITY[city];
    const partner = partnerPool[Math.floor(rng() * partnerPool.length)];
    const customer = CUSTOMERS[Math.floor(rng() * CUSTOMERS.length)];
    const issueList = ISSUES_BY_CATEGORY[category];
    const issue = issueList[Math.floor(rng() * issueList.length)];

    const priority = pickWeighted<Priority>(
      rng,
      ['Critical', 'High', 'Medium', 'Low'],
      [0.14, 0.28, 0.38, 0.2]
    );
    const slaTargetHours = TARGET_HOURS[priority];

    // Give Appliance Repair & Electrical slightly higher breach likelihood to create meaningful insights
    const breachBias =
      category === 'Appliance Repair'
        ? 0.26
        : category === 'Electrical'
          ? 0.21
          : category === 'Plumbing'
            ? 0.16
            : 0.11;
    const cityBias = city === 'Delhi NCR' ? 0.06 : city === 'Aligarh' ? 0.03 : 0;

    const roll = rng();
    let status: SlaStatus;
    if (daysAgo >= 3) {
      status = roll < breachBias + cityBias ? 'Breached' : 'Resolved';
    } else if (roll < breachBias + cityBias) {
      status = 'Breached';
    } else if (roll < breachBias + cityBias + 0.26) {
      status = 'At Risk';
    } else if (roll < 0.68) {
      status = 'On Track';
    } else {
      status = 'Resolved';
    }

    let resolutionHours: number;
    if (status === 'Breached') {
      resolutionHours = Number((slaTargetHours * (1.25 + rng() * 1.1)).toFixed(1));
    } else if (status === 'At Risk') {
      resolutionHours = Number((slaTargetHours * (0.78 + rng() * 0.2)).toFixed(1));
    } else if (status === 'On Track') {
      resolutionHours = Number((slaTargetHours * (0.25 + rng() * 0.45)).toFixed(1));
    } else {
      resolutionHours = Number((slaTargetHours * (0.35 + rng() * 0.6)).toFixed(1));
    }

    const csat =
      status === 'Resolved'
        ? Number((4.1 + rng() * 0.9).toFixed(1))
        : status === 'Breached'
          ? Number((2.0 + rng() * 1.6).toFixed(1))
          : status === 'At Risk'
            ? Number((3.2 + rng() * 1.0).toFixed(1))
            : null;

    const [minVal, maxVal] = VALUE_RANGE[category];
    const orderValueInr = Math.round((minVal + rng() * (maxVal - minVal)) / 50) * 50;

    const rootCause =
      status === 'Resolved' || status === 'On Track'
        ? ROOT_CAUSES[6]
        : ROOT_CAUSES[Math.floor(rng() * 6)];

    tickets.push({
      id,
      createdAt,
      city,
      category,
      partner,
      customer,
      issue,
      priority,
      status,
      slaTargetHours,
      resolutionHours,
      csat,
      orderValueInr,
      rootCause,
      notes: [
        {
          id: `${id}-n1`,
          timestamp: `${createdAt} 09:30`,
          author: 'Shift Lead',
          text:
            status === 'Breached'
              ? `Escalated to ${city} hub coordinator — ${rootCause.toLowerCase()}.`
              : status === 'At Risk'
                ? 'Proactive check-in sent to partner; monitoring SLA window closely.'
                : 'Ticket assigned and checklist acknowledged by partner.',
        },
      ],
    });
  }

  return tickets.sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : b.id.localeCompare(a.id)));
}

export const DEFAULT_FILTERS = {
  search: '',
  city: 'All',
  category: 'All',
  status: 'All',
  priority: 'All',
  dateWindow: 'all' as const,
};
