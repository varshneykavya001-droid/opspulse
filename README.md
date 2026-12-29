# OpsPulse — Service Operations & SLA Command Center

Interactive operations analytics & SLA management dashboard built for real-world service workflows: tracking SLA compliance, identifying hub/category bottlenecks, auditing partner performance, importing custom CSV logs, and generating executive SOP briefings.

**Built by [Kavya Varshney](https://www.linkedin.com/in/kavya-varshney-56456a331/)** · [Portfolio](https://kavyavarshneyportfolio.netlify.app) · [RailBus Live](https://raibuslive.netlify.app)

## Features

- **Live Executive KPIs** — SLA compliance %, breached vs. at-risk counts, average resolution time, CSAT, and order value at risk (`₹`) recalculate instantaneously on every filter or ticket change.
- **Interactive Multi-Filter Engine** — Filter by hub/city, service category, SLA status, priority, date window (`7D` / `14D` / `All`), and full-text search across ticket IDs, issues, partners, and root causes.
- **Drill-Down Recharts Visualizations** — Daily volume & SLA % composed chart, SLA status donut, category breach-rate horizontal bar chart (click to filter), and hub SLA scorecard.
- **Actionable Ticket Queue & Drawer** — Sortable, paginated queue with slide-over detail drawer to update SLA status, append timestamped escalation notes, delete tickets, or log new tickets (persisted in `localStorage`).
- **Partner SLA Leaderboard** — Automatically ranks field partners into `Top Performer`, `Healthy`, `Watchlist`, and `Critical` tiers.
- **100% Client-Side CSV Import / Export** — Drag-and-drop your own operations CSV with smart header matching, download a sample template, or export the exact filtered dataset.
- **Executive Ops Briefing** — Deterministic Markdown SOP summary highlighting top bottlenecks, worst-performing hubs, and prioritized action items (copy or download `.md`).
- **Light & Dark Mode** — Clean high-contrast executive interface, fully responsive across desktop and mobile.

## Tech Stack

- **React 18** + **TypeScript 5**
- **Vite 6**
- **Tailwind CSS 3**
- **Recharts 2**
- **Lucide React**

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Data Notice

OpsPulse ships with a **120-ticket simulated demo dataset** across 5 Indian hubs (Gurugram, Noida, Delhi NCR, Jaipur, Aligarh) so anyone can explore the dashboard immediately. Custom CSV files uploaded inside the app are parsed locally in your browser and never leave your device.
