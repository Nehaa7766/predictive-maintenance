/**
 * Micro sparkline chart for sensor readings – used inline in tables/cards.
 */
import { LineChart, Line, ResponsiveContainer, Tooltip } from "recharts";

interface SensorSparklineProps {
  data: { value: number }[];
  color?: string;
  height?: number;
}

export function SensorSparkline({ data, color = "#3b82f6", height = 32 }: SensorSparklineProps) {
  if (!data || data.length < 2) {
    return <div className="h-8 bg-muted/30 rounded" style={{ height }} />;
  }
  return (
    <div style={{ width: 80, height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <Tooltip
            contentStyle={{ display: 'none' }}
            cursor={false}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
