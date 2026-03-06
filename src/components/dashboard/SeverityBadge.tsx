import { cn } from "@/lib/utils";

type Severity = "critical" | "warning" | "normal";

interface SeverityBadgeProps {
  severity: Severity;
  size?: "sm" | "md";
  className?: string;
}

export function SeverityBadge({ severity, size = "md", className }: SeverityBadgeProps) {
  const variants = {
    critical: "bg-critical text-critical-foreground",
    warning: "bg-warning text-warning-foreground",
    normal: "bg-success text-success-foreground",
  };

  const sizes = {
    sm: "text-[10px] px-1.5 py-0.5",
    md: "text-xs px-2 py-1",
  };

  const labels = {
    critical: "Critical",
    warning: "Warning",
    normal: "Normal",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full font-medium",
        variants[severity],
        sizes[size],
        className
      )}
    >
      {labels[severity]}
    </span>
  );
}
