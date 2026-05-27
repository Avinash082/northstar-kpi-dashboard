import type { FormatType } from '../types';

export function formatValue(value: number, format: FormatType): string {
  if (format === '$') {
    const abs = Math.abs(value);
    const sign = value < 0 ? '-' : '';
    if (abs >= 1_000_000_000) return `${sign}$${(abs / 1_000_000_000).toFixed(1)}B`;
    if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(1)}M`;
    if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(0)}K`;
    return `${sign}$${abs.toFixed(0)}`;
  }
  if (format === '%') {
    return `${value.toFixed(1)}%`;
  }
  // '#'
  return value.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

export function formatDelta(value: number, format: FormatType): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${formatValue(value, format)}`;
}

export function formatPct(value: number): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}%`;
}
