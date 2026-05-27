import { LineChart, Line, ResponsiveContainer } from 'recharts';
import type { QuarterlyValue } from '../types';

interface SparklineProps {
  data: QuarterlyValue[];
  positive: boolean;
}

export function Sparkline({ data, positive }: SparklineProps) {
  const color = positive ? '#4ade80' : '#f87171';
  return (
    <ResponsiveContainer width="100%" height={40}>
      <LineChart data={data}>
        <Line
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
