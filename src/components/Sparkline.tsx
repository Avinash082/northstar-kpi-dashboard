import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { useTheme } from '../context/ThemeContext';
import type { QuarterlyValue } from '../types';

interface SparklineProps {
  data: QuarterlyValue[];
  positive: boolean;
}

export function Sparkline({ data, positive }: SparklineProps) {
  const { theme } = useTheme();
  
  // Theme-aware colors
  const greenColor = theme === 'dark' ? '#4ade80' : '#059669';
  const redColor = theme === 'dark' ? '#f87171' : '#dc2626';
  const color = positive ? greenColor : redColor;
  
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
