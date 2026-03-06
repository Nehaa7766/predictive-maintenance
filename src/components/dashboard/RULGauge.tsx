/**
 * Remaining Useful Life (RUL) Gauge
 * Visualises how much life an asset has left as a horizontal progress bar
 * with colour-coded zones and a predicted failure date.
 */
import { cn } from "@/lib/utils";
import { Clock, AlertTriangle, CheckCircle2 } from "lucide-react";

interface RULGaugeProps {
  rulHours: number;       // remaining useful life in hours
  maxHours?: number;      // scale (default 2000 h)
  className?: string;
  showDate?: boolean;
}

export function RULGauge({ rulHours, maxHours = 2000, className, showDate = true }: RULGaugeProps) {
  const pct = Math.min(100, (rulHours / maxHours) * 100);
  const days = Math.floor(rulHours / 24);
  const hours = Math.round(rulHours % 24);

  const severity = rulHours < 48 ? 'critical' : rulHours < 200 ? 'warning' : 'normal';
  const barColor = severity === 'critical' ? 'bg-critical' : severity === 'warning' ? 'bg-warning' : 'bg-success';
  const textColor = severity === 'critical' ? 'text-critical' : severity === 'warning' ? 'text-warning' : 'text-success';

  const failureDate = new Date(Date.now() + rulHours * 3_600_000);

  return (
    <div className={cn("w-full", className)}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          {severity === 'critical'
            ? <AlertTriangle className="w-3.5 h-3.5 text-critical" />
            : severity === 'warning'
              ? <Clock className="w-3.5 h-3.5 text-warning" />
              : <CheckCircle2 className="w-3.5 h-3.5 text-success" />}
          <span className="text-xs text-muted-foreground font-medium">Remaining Useful Life</span>
        </div>
        <span className={cn("text-sm font-bold", textColor)}>
          {days > 0 ? `${days}d ${hours}h` : `${Math.round(rulHours)}h`}
        </span>
      </div>

      {/* Track */}
      <div className="h-2.5 bg-muted rounded-full overflow-hidden relative">
        {/* Zone markers */}
        <div className="absolute inset-0 flex">
          <div className="w-[10%] border-r border-background/50 bg-critical/30" />
          <div className="w-[15%] border-r border-background/50 bg-warning/20" />
          <div className="flex-1 bg-success/10" />
        </div>
        {/* Fill */}
        <div
          className={cn("absolute left-0 top-0 h-full rounded-full transition-all duration-700", barColor)}
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="flex justify-between text-[9px] text-muted-foreground mt-1">
        <span className="text-critical">Critical (&lt;48h)</span>
        <span className="text-warning">Warning (&lt;200h)</span>
        <span className="text-success">Healthy</span>
      </div>

      {showDate && (
        <p className="text-[10px] text-muted-foreground mt-1.5">
          Predicted failure:{' '}
          <span className={cn("font-medium", textColor)}>
            {failureDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
        </p>
      )}
    </div>
  );
}
