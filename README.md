# NorthStar Analytics — Executive KPI Dashboard

A single-page React + TypeScript application built for the CFO's office at NorthStar Analytics.

## Live Demo
> Deploy with `vercel deploy` from this directory (Vercel CLI required).

## Setup

```bash
npm install
npm run dev        # development server at http://localhost:5173
npm run build      # production build → dist/
npm run preview    # preview production build locally
```

The CSV (`public/kpi_dataset.csv`) is loaded at startup — no backend required.

## Architecture

```
src/
  types/       # Shared TypeScript interfaces (RawRow, KpiCard, DrillDownData…)
  lib/
    kpiEngine.ts   # Pure data transforms: deriveKpiCards, deriveDrillDown
    formatters.ts  # Single formatter utility (formatValue, formatDelta, formatPct)
  hooks/
    useDataset.ts  # PapaParse CSV loader, returns rows + loading state
  components/
    KpiCardComponent.tsx  # Clickable KPI card with sparkline
    Sparkline.tsx         # Recharts thin line chart
    DrillDown.tsx         # Full drill-down: area chart, bar breakdown, actuals table
  App.tsx       # Root: grid ↔ drill-down navigation + loading/error states
  index.css     # Design system (CSS vars, all component styles)
```

**Data layer is fully separate from presentation.** `kpiEngine.ts` is pure functions over `RawRow[]` — easy to unit test with Jest/Vitest without mounting any React components.

## Library choices

| Choice | Why |
|---|---|
| Vite | Fast HMR, near-zero config for React+TS |
| Recharts | Declarative, composable, great TypeScript types; sufficient for this scope |
| PapaParse | Battle-tested CSV parser; streaming + `dynamicTyping` for zero-friction loading |
| Lucide React | Consistent, tree-shakable icon set |
| CSS variables (no CSS-in-JS) | Zero runtime cost; easy theming; readable |

## Theme Toggle

The dashboard supports **Light and Dark themes** with automatic persistence:

- **Toggle Button**: Click the sun/moon icon in the top-right header to switch themes
- **Automatic Persistence**: Your theme preference is saved in `localStorage` and restored on page reload
- **Real-time Updates**: All charts, cards, tables, and UI elements adapt instantly
- **Theme-Aware Colors**:
  - Light mode: Clean, bright interface for daytime use
  - Dark mode: Eye-friendly interface for low-light environments
- **Implementation**: Uses React Context (`ThemeContext`) with CSS custom properties for seamless switching

## KPI Definitions

| # | KPI | Computation |
|---|---|---|
| 1 | Bookings | SUM(KPI_VALUE) where KPI = 'Bookings' |
| 2 | Open Pipeline | SUM(KPI_VALUE) where KPI = 'Open Pipeline' |
| 3 | IQC Pipeline | SUM(KPI_VALUE) where KPI = 'IQC Pipeline' |
| 4 | Renewal Bookings | SUM(KPI_VALUE) where KPI = 'Renewal Bookings' |
| 5 | Average Deal Size | SUM(Bookings) / COUNT(DISTINCT OPPORTUNITY_ID) where KPI='Bookings' |
| 6 | New Logos | COUNT(DISTINCT ACCOUNT_ID) where KPI='Bookings' AND NEW_LOGO_FLAG='Y' |
| 7 | Win Rate by Value | SUM(Bookings.KPI_VALUE) / SUM(Atbats.KPI_VALUE) |

Current quarter = **4QFY26**. Prior quarter = 3QFY26. Prior year quarter = 4QFY25.

## With more time

- Add global dimension filters (Theater / Product / Segment) across all cards
- Extract KPI computation to a Web Worker to keep the main thread free
- Add Vitest unit tests for `kpiEngine.ts` (all KPI derivations + edge cases)
- Persist selected drill-down in URL hash for shareability
- Add a month-level time series toggle in the drill-down
- Surface Deal Velocity as an 8th KPI (avg days to close)
