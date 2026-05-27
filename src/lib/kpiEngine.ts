import type {
  RawRow,
  KpiCard,
  KpiName,
  DrillDownData,
  QuarterlyValue,
  DimensionBreakdown,
  FormatType,
} from '../types';

const CURRENT_QUARTER = '4QFY26';
const PRIOR_Q = '3QFY26';
const PRIOR_Y = '4QFY25';

const QUARTER_ORDER = ['4QFY25', '1QFY26', '2QFY26', '3QFY26', '4QFY26'];

// ─── helpers ─────────────────────────────────────────────────────────────────

function sumKpi(rows: RawRow[], kpiName: string, quarter?: string): number {
  return rows
    .filter((r) => r.KPI === kpiName && (!quarter || r.FISCAL_QUARTER_NAME === quarter))
    .reduce((acc, r) => acc + r.KPI_VALUE, 0);
}

function distinctOpps(rows: RawRow[], kpiName: string, quarter?: string): Set<string> {
  const filtered = rows.filter(
    (r) => r.KPI === kpiName && (!quarter || r.FISCAL_QUARTER_NAME === quarter)
  );
  return new Set(filtered.map((r) => r.OPPORTUNITY_ID));
}

function distinctAccounts(
  rows: RawRow[],
  kpiName: string,
  flag: string,
  quarter?: string
): Set<string> {
  const filtered = rows.filter(
    (r) =>
      r.KPI === kpiName &&
      r.NEW_LOGO_FLAG === flag &&
      (!quarter || r.FISCAL_QUARTER_NAME === quarter)
  );
  return new Set(filtered.map((r) => r.ACCOUNT_ID));
}

function safePct(num: number, den: number): number {
  if (den === 0) return 0;
  return (num / den) * 100;
}

function avgDealSize(rows: RawRow[], quarter?: string): number {
  const total = sumKpi(rows, 'Bookings', quarter);
  const opps = distinctOpps(rows, 'Bookings', quarter);
  return opps.size === 0 ? 0 : total / opps.size;
}

function newLogos(rows: RawRow[], quarter?: string): number {
  return distinctAccounts(rows, 'Bookings', 'Y', quarter).size;
}

function winRate(rows: RawRow[], quarter?: string): number {
  const bookings = sumKpi(rows, 'Bookings', quarter);
  const atbats = sumKpi(rows, 'Atbats', quarter);
  return safePct(bookings, atbats);
}

function computeKpiValue(rows: RawRow[], kpi: KpiName, quarter?: string): number {
  switch (kpi) {
    case 'Bookings':
      return sumKpi(rows, 'Bookings', quarter);
    case 'Open Pipeline':
      return sumKpi(rows, 'Open Pipeline', quarter);
    case 'IQC Pipeline':
      return sumKpi(rows, 'IQC Pipeline', quarter);
    case 'Renewal Bookings':
      return sumKpi(rows, 'Renewal Bookings', quarter);
    case 'Average Deal Size':
      return avgDealSize(rows, quarter);
    case 'New Logos':
      return newLogos(rows, quarter);
    case 'Win Rate by Value':
      return winRate(rows, quarter);
    default:
      return 0;
  }
}

const KPI_FORMATS: Record<KpiName, FormatType> = {
  Bookings: '$',
  'Open Pipeline': '$',
  'IQC Pipeline': '$',
  'Renewal Bookings': '$',
  'Average Deal Size': '$',
  'New Logos': '#',
  'Win Rate by Value': '%',
};

const KPI_UP_IS_GOOD: Record<KpiName, boolean> = {
  Bookings: true,
  'Open Pipeline': true,
  'IQC Pipeline': true,
  'Renewal Bookings': true,
  'Average Deal Size': true,
  'New Logos': true,
  'Win Rate by Value': true,
};

const ALL_KPIS: KpiName[] = [
  'Bookings',
  'Open Pipeline',
  'IQC Pipeline',
  'Renewal Bookings',
  'Average Deal Size',
  'New Logos',
  'Win Rate by Value',
];

// ─── main derivation ──────────────────────────────────────────────────────────

export function deriveKpiCards(rows: RawRow[]): KpiCard[] {
  return ALL_KPIS.map((kpi) => {
    const current = computeKpiValue(rows, kpi, CURRENT_QUARTER);
    const priorQ = computeKpiValue(rows, kpi, PRIOR_Q);
    const priorY = computeKpiValue(rows, kpi, PRIOR_Y);

    const qoqDelta = current - priorQ;
    const qoqPct = priorQ === 0 ? 0 : (qoqDelta / priorQ) * 100;
    const yoyDelta = current - priorY;
    const yoyPct = priorY === 0 ? 0 : (yoyDelta / priorY) * 100;

    const trend: QuarterlyValue[] = QUARTER_ORDER.map((q, i) => ({
      quarter: q,
      quarterKey: i,
      value: computeKpiValue(rows, kpi, q),
    }));

    return {
      id: kpi,
      label: kpi,
      format: KPI_FORMATS[kpi],
      currentValue: current,
      priorQValue: priorQ,
      priorYValue: priorY,
      qoqDelta,
      qoqPct,
      yoyDelta,
      yoyPct,
      trend,
      upIsGood: KPI_UP_IS_GOOD[kpi],
    };
  });
}

// ─── drill-down ───────────────────────────────────────────────────────────────

function dimensionBreakdown(
  rows: RawRow[],
  kpi: KpiName,
  quarter: string,
  dimension: 'THEATER' | 'PRODUCT' | 'SEGMENT'
): DimensionBreakdown[] {
  const grouped: Record<string, RawRow[]> = {};
  const filtered = rows.filter(
    (r) => r.FISCAL_QUARTER_NAME === quarter
  );

  filtered.forEach((r) => {
    const key = r[dimension];
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(r);
  });

  return Object.entries(grouped).map(([label, rws]) => ({
    label,
    value: computeKpiValue(rws, kpi),
  }));
}

export function deriveDrillDown(rows: RawRow[], kpi: KpiName): DrillDownData {
  const current = computeKpiValue(rows, kpi, CURRENT_QUARTER);
  const priorQ = computeKpiValue(rows, kpi, PRIOR_Q);
  const priorY = computeKpiValue(rows, kpi, PRIOR_Y);

  const qoqDelta = current - priorQ;
  const qoqPct = priorQ === 0 ? 0 : (qoqDelta / priorQ) * 100;
  const yoyDelta = current - priorY;
  const yoyPct = priorY === 0 ? 0 : (yoyDelta / priorY) * 100;

  const timeSeries: QuarterlyValue[] = QUARTER_ORDER.map((q, i) => ({
    quarter: q,
    quarterKey: i,
    value: computeKpiValue(rows, kpi, q),
  }));

  return {
    kpi,
    format: KPI_FORMATS[kpi],
    currentValue: current,
    qoqDelta,
    qoqPct,
    yoyDelta,
    yoyPct,
    timeSeries,
    theaterBreakdown: dimensionBreakdown(rows, kpi, CURRENT_QUARTER, 'THEATER'),
    productBreakdown: dimensionBreakdown(rows, kpi, CURRENT_QUARTER, 'PRODUCT'),
    segmentBreakdown: dimensionBreakdown(rows, kpi, CURRENT_QUARTER, 'SEGMENT'),
    upIsGood: KPI_UP_IS_GOOD[kpi],
  };
}
