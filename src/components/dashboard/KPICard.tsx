import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: "default" | "critical" | "warning" | "success";
  className?: string;
}

export function KPICard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  variant = "default",
  className,
}: KPICardProps) {
  const variants = {
    default: "bg-card",
    critical: "bg-critical/5 border-critical/20",
    warning: "bg-warning/5 border-warning/20",
    success: "bg-success/5 border-success/20",
  };

  const iconVariants = {
    default: "bg-primary/10 text-primary",
    critical: "bg-critical/10 text-critical",
    warning: "bg-warning/10 text-warning",
    success: "bg-success/10 text-success",
  };

  return (
    <div
      className={cn(
        "card-elevated p-4 lg:p-5 transition-all hover:shadow-elevated",
        variants[variant],
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-muted-foreground truncate">{title}</p>
          <p className="mt-1 text-2xl lg:text-3xl font-bold text-foreground">{value}</p>
          {subtitle && (
            <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
          )}
          {trend && (
            <p
              className={cn(
                "mt-2 text-xs font-medium",
                trend.isPositive ? "text-success" : "text-critical"
              )}
            >
              {trend.isPositive ? "↑" : "↓"} {Math.abs(trend.value)}% from last week
            </p>
          )}
        </div>
        <div className={cn("p-2 lg:p-3 rounded-xl flex-shrink-0", iconVariants[variant])}>
          <Icon className="w-5 h-5 lg:w-6 lg:h-6" />
        </div>
      </div>
    </div>
  );
}
