import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { KpiCard } from '../types';
import { formatValue, formatPct } from '../lib/formatters';
import { Sparkline } from './Sparkline';

interface KpiCardProps {
  card: KpiCard;
  onClick: () => void;
}

const KPI_ICONS: Record<string, string> = {
  'Bookings': '◈',
  'Open Pipeline': '◎',
  'IQC Pipeline': '⬡',
  'Renewal Bookings': '↻',
  'Average Deal Size': '◆',
  'New Logos': '✦',
  'Win Rate by Value': '◐',
};

export function KpiCardComponent({ card, onClick }: KpiCardProps) {
  const isPositive = card.qoqDelta >= 0;
  const isGood = card.upIsGood ? isPositive : !isPositive;

  const TrendIcon = card.qoqDelta === 0
    ? Minus
    : isPositive ? TrendingUp : TrendingDown;

  const deltaColor = isGood ? 'delta-good' : 'delta-bad';

  return (
    <button
      className="kpi-card"
      onClick={onClick}
      aria-label={`${card.label}: ${formatValue(card.currentValue, card.format)}. Click for details.`}
    >
      <div className="kpi-card-header">
        <span className="kpi-icon">{KPI_ICONS[card.label] ?? '●'}</span>
        <span className="kpi-label">{card.label}</span>
      </div>

      <div className="kpi-value">
        {formatValue(card.currentValue, card.format)}
      </div>

      <div className="kpi-sparkline">
        <Sparkline data={card.trend} positive={isGood} />
      </div>

      <div className={`kpi-delta ${deltaColor}`}>
        <TrendIcon size={13} strokeWidth={2.5} />
        <span className="delta-pct">{formatPct(card.qoqPct)}</span>
        <span className="delta-label">vs prior Q</span>
      </div>
    </button>
  );
}
