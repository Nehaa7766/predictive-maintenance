/**
 * Degradation Curve Component
 * Shows asset health history + AI-projected future degradation.
 */
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, ReferenceDot
} from "recharts";
import { BrainCircuit } from "lucide-react";
import { cn } from "@/lib/utils";

interface DegradationPoint {
  label: string;
  health: number;
  projected?: boolean;
}

interface DegradationCurveProps {
  assetId: string;
  currentHealth: number;
  degradationRate: number;   // health points per day
  rulHours: number;
  className?: string;
}

function buildCurveData(currentHealth: number, degradationRate: number, rulHours: number): DegradationPoint[] {
  const points: DegradationPoint[] = [];

  // Past 14 days (simulated history – slightly higher health)
  for (let i = 14; i >= 1; i--) {
    const past = Math.min(100, currentHealth + degradationRate * i * 0.8 + (Math.random() - 0.5) * 3);
    const d = new Date();
    d.setDate(d.getDate() - i);
    points.push({
      label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      health: Math.round(past),
      projected: false,
    });
  }

  // Today
  points.push({ label: 'Today', health: Math.round(currentHealth), projected: false });

  // Future projection
  const projDays = Math.min(60, Math.ceil(rulHours / 24) + 5);
  for (let i = 1; i <= projDays; i += 3) {
    const future = Math.max(0, currentHealth - degradationRate * i);
    const d = new Date();
    d.setDate(d.getDate() + i);
    points.push({
      label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      health: Math.round(future),
      projected: true,
    });
    if (future <= 0) break;
  }

  return points;
}

export function DegradationCurve({ currentHealth, degradationRate, rulHours, className }: DegradationCurveProps) {
  const data = buildCurveData(currentHealth, degradationRate * 30, rulHours); // convert monthly→daily
  const todayIdx = data.findIndex(d => d.label === 'Today');

  // Split history vs projection for dual colouring
  const history    = data.slice(0, todayIdx + 1);
  const projection = data.slice(todayIdx);

  const combined = data.map(d => ({
    ...d,
    histHealth: d.projected ? undefined : d.health,
    projHealth: d.projected || d.label === 'Today' ? d.health : undefined,
  }));

  return (
    <div className={cn("w-full", className)}>
      <div className="flex items-center gap-2 mb-3">
        <BrainCircuit className="w-4 h-4 text-primary" />
        <span className="text-sm font-semibold text-foreground">AI Health Degradation Curve</span>
        <div className="ml-auto flex gap-4 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-primary inline-block rounded" />Historical
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-warning inline-block rounded border-dashed border-t" style={{ borderStyle: 'dashed' }} />AI Projected
          </span>
        </div>
      </div>

      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={combined} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="histGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="projGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#f59e0b" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis
              dataKey="label"
              fontSize={9}
              stroke="hsl(var(--muted-foreground))"
              interval={Math.floor(combined.length / 6)}
            />
            <YAxis
              domain={[0, 100]}
              fontSize={10}
              stroke="hsl(var(--muted-foreground))"
              tickFormatter={v => `${v}`}
            />
            <ReferenceLine y={65} stroke="#f59e0b" strokeDasharray="4 2"
              label={{ value: 'Warning', position: 'right', fontSize: 9, fill: '#f59e0b' }} />
            <ReferenceLine y={40} stroke="#ef4444" strokeDasharray="4 2"
              label={{ value: 'Critical', position: 'right', fontSize: 9, fill: '#ef4444' }} />

            {/* Today line */}
            <ReferenceLine
              x="Today"
              stroke="hsl(var(--primary))"
              strokeWidth={1.5}
              label={{ value: 'Now', position: 'top', fontSize: 9, fill: 'hsl(var(--primary))' }}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: 8, fontSize: 11,
              }}
              formatter={(v: number, name: string) => [
                `${v}%`,
                name === 'histHealth' ? 'Actual Health' : 'Projected Health',
              ]}
            />

            <Area
              type="monotone"
              dataKey="histHealth"
              stroke="#3b82f6"
              strokeWidth={2}
              fill="url(#histGrad)"
              connectNulls={false}
              dot={false}
              animationDuration={400}
            />
            <Area
              type="monotone"
              dataKey="projHealth"
              stroke="#f59e0b"
              strokeWidth={2}
              strokeDasharray="5 3"
              fill="url(#projGrad)"
              connectNulls={false}
              dot={false}
              animationDuration={400}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
