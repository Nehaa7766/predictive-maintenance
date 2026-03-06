import { AlertTriangle, Clock } from "lucide-react";
import { SeverityBadge } from "./SeverityBadge";
import { cn } from "@/lib/utils";

interface AlertCardProps {
  assetName: string;
  assetId: string;
  severity: "critical" | "warning" | "normal";
  issueType: string;
  timestamp: string;
  className?: string;
}

export function AlertCard({
  assetName,
  assetId,
  severity,
  issueType,
  timestamp,
  className,
}: AlertCardProps) {
  return (
    <div
      className={cn(
        "card-elevated p-3 lg:p-4 transition-all hover:shadow-elevated",
        severity === "critical" && "border-l-4 border-l-critical",
        severity === "warning" && "border-l-4 border-l-warning",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "p-2 rounded-lg flex-shrink-0",
            severity === "critical" && "bg-critical/10",
            severity === "warning" && "bg-warning/10",
            severity === "normal" && "bg-success/10"
          )}
        >
          <AlertTriangle
            className={cn(
              "w-4 h-4",
              severity === "critical" && "text-critical",
              severity === "warning" && "text-warning",
              severity === "normal" && "text-success"
            )}
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-sm text-foreground truncate">{assetName}</span>
            <SeverityBadge severity={severity} size="sm" />
          </div>
          <p className="text-xs text-muted-foreground mt-1">{assetId}</p>
          <p className="text-sm text-foreground mt-2">{issueType}</p>
          <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
            <Clock className="w-3 h-3" />
            <span>{timestamp}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
