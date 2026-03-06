import { cn } from "@/lib/utils";

interface HealthGaugeProps {
  value: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

export function HealthGauge({ value, size = "md", showLabel = true, className }: HealthGaugeProps) {
  const sizes = {
    sm: { width: 60, strokeWidth: 6, fontSize: "text-sm" },
    md: { width: 100, strokeWidth: 8, fontSize: "text-xl" },
    lg: { width: 160, strokeWidth: 10, fontSize: "text-3xl" },
  };

  const { width, strokeWidth, fontSize } = sizes[size];
  const radius = (width - strokeWidth) / 2;
  const circumference = radius * Math.PI;
  const progress = (value / 100) * circumference;

  const getColor = () => {
    if (value >= 80) return "gauge-fill-healthy";
    if (value >= 50) return "gauge-fill-warning";
    return "gauge-fill-critical";
  };

  const getTextColor = () => {
    if (value >= 80) return "text-success";
    if (value >= 50) return "text-warning";
    return "text-critical";
  };

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)}>
      <svg
        width={width}
        height={width / 2 + strokeWidth}
        className="transform -rotate-0"
      >
        {/* Background track */}
        <path
          d={`M ${strokeWidth / 2} ${width / 2} A ${radius} ${radius} 0 0 1 ${width - strokeWidth / 2} ${width / 2}`}
          fill="none"
          className="gauge-track"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        {/* Progress fill */}
        <path
          d={`M ${strokeWidth / 2} ${width / 2} A ${radius} ${radius} 0 0 1 ${width - strokeWidth / 2} ${width / 2}`}
          fill="none"
          className={getColor()}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${progress} ${circumference}`}
          style={{ transition: "stroke-dasharray 0.5s ease-in-out" }}
        />
      </svg>
      {showLabel && (
        <div className="absolute bottom-0 flex flex-col items-center">
          <span className={cn("font-bold", fontSize, getTextColor())}>{value}</span>
          {size !== "sm" && (
            <span className="text-xs text-muted-foreground">Health Score</span>
          )}
        </div>
      )}
    </div>
  );
}
