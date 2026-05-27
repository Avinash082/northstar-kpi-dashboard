export interface RawRow {
  KPI: string;
  KPI_VALUE: number;
  FISCAL_QUARTER_NAME: string;
  FISCAL_QUARTER_KEY: number;
  FISCAL_MONTH_NAME: string;
  FISCAL_MONTH_KEY: number;
  FISCAL_YEAR_NAME: string;
  THEATER: string;
  PRODUCT: string;
  SEGMENT: string;
  OPPORTUNITY_ID: string;
  ACCOUNT_ID: string;
  ACCOUNT_NAME: string;
  RECORD_TYPE: string;
  NEW_LOGO_FLAG: string;
  DEAL_VELOCITY: number | null;
  SYMBOL: string;
}

export type KpiName =
  | 'Bookings'
  | 'Open Pipeline'
  | 'IQC Pipeline'
  | 'Renewal Bookings'
  | 'Average Deal Size'
  | 'New Logos'
  | 'Win Rate by Value';

export type FormatType = '$' | '#' | '%';

export interface KpiCard {
  id: KpiName;
  label: KpiName;
  format: FormatType;
  currentValue: number;
  priorQValue: number;
  priorYValue: number;
  qoqDelta: number;
  qoqPct: number;
  yoyDelta: number;
  yoyPct: number;
  trend: QuarterlyValue[];
  upIsGood: boolean;
}

export interface QuarterlyValue {
  quarter: string;
  quarterKey: number;
  value: number;
}

export interface DimensionBreakdown {
  label: string;
  value: number;
}

export interface DrillDownData {
  kpi: KpiName;
  format: FormatType;
  currentValue: number;
  qoqDelta: number;
  qoqPct: number;
  yoyDelta: number;
  yoyPct: number;
  timeSeries: QuarterlyValue[];
  theaterBreakdown: DimensionBreakdown[];
  productBreakdown: DimensionBreakdown[];
  segmentBreakdown: DimensionBreakdown[];
  upIsGood: boolean;
}
