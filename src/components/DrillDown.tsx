import { useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts';
import { ArrowLeft, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import type { DrillDownData } from '../types';
import { formatValue, formatDelta, formatPct } from '../lib/formatters';

interface DrillDownProps {
  data: DrillDownData;
  onBack: () => void;
}

type Dimension = 'THEATER' | 'PRODUCT' | 'SEGMENT';

const DIMENSION_LABELS: Record<Dimension, string> = {
  THEATER: 'Theater',
  PRODUCT: 'Product',
  SEGMENT: 'Segment',
};

const BAR_COLORS_LIGHT = ['#6366f1', '#818cf8', '#a5b4fc', '#c7d2fe', '#e0e7ff'];
const BAR_COLORS_DARK = ['#6366f1', '#a78bfa', '#c4b5fd', '#818cf8', '#4f46e5'];

const KPI_DESCRIPTIONS: Record<string, string> = {
  'Bookings': 'Total value of closed-won opportunities',
  'Open Pipeline': 'Value of open opportunities scheduled to close this period',
  'IQC Pipeline': 'Value of opportunities created in the current quarter',
  'Renewal Bookings': 'Value of renewal opportunities closed-won',
  'Average Deal Size': 'Won bookings divided by distinct won opportunities',
  'New Logos': 'Distinct first-time customer accounts won',
  'Win Rate by Value': 'Bookings as a share of qualified pipeline (Atbats)',
};

function DeltaBadge({
  label,
  delta,
  pct,
  format,
  upIsGood,
}: {
  label: string;
  delta: number;
  pct: number;
  format: DrillDownData['format'];
  upIsGood: boolean;
}) {
  const isPositive = delta >= 0;
  const isGood = upIsGood ? isPositive : !isPositive;
  const Icon = delta === 0 ? Minus : isPositive ? TrendingUp : TrendingDown;

  return (
    <div className={`delta-badge ${isGood ? 'delta-badge-good' : 'delta-badge-bad'}`}>
      <div className="delta-badge-label">{label}</div>
      <div className="delta-badge-row">
        <Icon size={14} strokeWidth={2.5} />
        <span className="delta-badge-pct">{formatPct(pct)}</span>
      </div>
      <div className="delta-badge-abs">{formatDelta(delta, format)}</div>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload, label, format }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <div className="tooltip-label">{label}</div>
      <div className="tooltip-value">{formatValue(payload[0].value, format)}</div>
    </div>
  );
}

export function DrillDown({ data, onBack }: DrillDownProps) {
  const [activeDim, setActiveDim] = useState<Dimension>('THEATER');
  const { theme } = useTheme();

  const breakdownMap: Record<Dimension, typeof data.theaterBreakdown> = {
    THEATER: data.theaterBreakdown,
    PRODUCT: data.productBreakdown,
    SEGMENT: data.segmentBreakdown,
  };

  const breakdown = breakdownMap[activeDim];

  // Theme-aware colors
  const gridStroke = theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
  const tickFill = theme === 'dark' ? 'rgba(255,255,255,0.45)' : 'rgba(26,29,46,0.6)';
  const yAxisFill = theme === 'dark' ? 'rgba(255,255,255,0.6)' : 'rgba(26,29,46,0.7)';
  const BAR_COLORS = theme === 'dark' ? BAR_COLORS_DARK : BAR_COLORS_LIGHT;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const areaFormatter = (value: any) => formatValue(value, data.format);

  return (
    <div className="drilldown">
      {/* Header */}
      <div className="drilldown-header">
        <button className="back-btn" onClick={onBack} aria-label="Back to dashboard">
          <ArrowLeft size={18} strokeWidth={2} />
          <span>Dashboard</span>
        </button>
        <div className="drilldown-title-block">
          <h2 className="drilldown-title">{data.kpi}</h2>
          <p className="drilldown-desc">{KPI_DESCRIPTIONS[data.kpi]}</p>
        </div>
        <div className="drilldown-current-value">
          {formatValue(data.currentValue, data.format)}
          <span className="drilldown-quarter">4QFY26</span>
        </div>
      </div>

      {/* Delta badges */}
      <div className="delta-badges-row">
        <DeltaBadge
          label="QoQ Change"
          delta={data.qoqDelta}
          pct={data.qoqPct}
          format={data.format}
          upIsGood={data.upIsGood}
        />
        <DeltaBadge
          label="YoY Change"
          delta={data.yoyDelta}
          pct={data.yoyPct}
          format={data.format}
          upIsGood={data.upIsGood}
        />
      </div>

      {/* Charts */}
      <div className="drilldown-charts">
        {/* Time series */}
        <div className="chart-panel chart-panel-wide">
          <h3 className="chart-title">Quarterly Trend</h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={data.timeSeries} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis
                dataKey="quarter"
                tick={{ fill: tickFill, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={areaFormatter}
                tick={{ fill: tickFill, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={70}
              />
              <Tooltip content={<CustomTooltip format={data.format} />} />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#6366f1"
                strokeWidth={2.5}
                fill="url(#areaGrad)"
                dot={{ fill: '#6366f1', r: 4, strokeWidth: 0 }}
                activeDot={{ r: 6, fill: '#818cf8' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Breakdown */}
        <div className="chart-panel">
          <div className="breakdown-header">
            <h3 className="chart-title">Current Quarter Breakdown</h3>
            <div className="dim-toggle" role="group" aria-label="Breakdown dimension">
              {(['THEATER', 'PRODUCT', 'SEGMENT'] as Dimension[]).map((dim) => (
                <button
                  key={dim}
                  className={`dim-btn ${activeDim === dim ? 'dim-btn-active' : ''}`}
                  onClick={() => setActiveDim(dim)}
                >
                  {DIMENSION_LABELS[dim]}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={breakdown} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
              <XAxis
                type="number"
                tickFormatter={areaFormatter}
                tick={{ fill: tickFill, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="label"
                tick={{ fill: yAxisFill, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={80}
              />
              <Tooltip content={<CustomTooltip format={data.format} />} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {breakdown.map((_, i) => (
                  <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Actuals table */}
      <div className="actuals-panel">
        <h3 className="chart-title">Quarterly Actuals</h3>
        <div className="actuals-table-wrapper">
          <table className="actuals-table">
            <thead>
              <tr>
                <th>Quarter</th>
                <th>Value</th>
                <th>QoQ #</th>
                <th>QoQ %</th>
              </tr>
            </thead>
            <tbody>
              {data.timeSeries.map((row, i) => {
                const prev = i > 0 ? data.timeSeries[i - 1].value : null;
                const qoqAbs = prev !== null ? row.value - prev : null;
                const qoqPctVal = prev !== null && prev !== 0 ? ((row.value - prev) / prev) * 100 : null;
                const isCurrent = row.quarter === '4QFY26';
                const isUp = qoqAbs !== null && qoqAbs >= 0;
                return (
                  <tr key={row.quarter} className={isCurrent ? 'actuals-current-row' : ''}>
                    <td>{row.quarter}{isCurrent && <span className="current-badge">Current</span>}</td>
                    <td className="actuals-value">{formatValue(row.value, data.format)}</td>
                    <td className={qoqAbs !== null ? (isUp ? 'actuals-up' : 'actuals-down') : ''}>
                      {qoqAbs !== null ? formatDelta(qoqAbs, data.format) : '—'}
                    </td>
                    <td className={qoqPctVal !== null ? (isUp ? 'actuals-up' : 'actuals-down') : ''}>
                      {qoqPctVal !== null ? formatPct(qoqPctVal) : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
