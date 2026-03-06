import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle, Search, CheckCircle2, XCircle, Eye, Bell, BrainCircuit,
  Clock, Filter, ChevronRight, WrenchIcon, User, Calendar, DollarSign,
  TrendingUp, RefreshCw, Play, Pause
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { SeverityBadge } from "@/components/dashboard/SeverityBadge";
import { Progress } from "@/components/ui/progress";
import { useSimulation, useWorkOrders } from "@/hooks/useSimulation";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { AssetAlert, WorkOrder } from "@/types";

function LiveDot({ color = "#22c55e" }: { color?: string }) {
  return (
    <span className="relative flex h-2 w-2">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: color }} />
      <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: color }} />
    </span>
  );
}

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  if (diff < 60000) return `${Math.floor(diff / 1000)}s ago`;
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
}

function AlertRow({ alert, onAck, onResolve, onView }: {
  alert: AssetAlert;
  onAck: (id: string) => void;
  onResolve: (id: string) => void;
  onView: (assetId: string) => void;
}) {
  return (
    <div className={cn(
      "p-4 rounded-xl border transition-all",
      alert.severity === 'critical'
        ? "bg-critical/5 border-critical/20 hover:border-critical/40"
        : alert.severity === 'warning'
          ? "bg-warning/5 border-warning/20 hover:border-warning/40"
          : "bg-card border-border hover:border-border"
    )}>
      <div className="flex items-start gap-3">
        <div className={cn(
          "p-2 rounded-lg flex-shrink-0 mt-0.5",
          alert.severity === 'critical' ? "bg-critical/10" : alert.severity === 'warning' ? "bg-warning/10" : "bg-primary/10"
        )}>
          <AlertTriangle className={cn("w-4 h-4", alert.severity === 'critical' ? "text-critical" : alert.severity === 'warning' ? "text-warning" : "text-primary")} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="text-sm font-semibold text-foreground">{alert.assetName}</span>
            <SeverityBadge severity={alert.severity} size="sm" />
            <Badge variant="outline" className="text-[10px]">{alert.status}</Badge>
            <span className="text-[10px] text-muted-foreground ml-auto">{timeAgo(alert.timestamp)}</span>
          </div>
          <p className="text-sm text-foreground font-medium">{alert.type}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{alert.message}</p>
          <div className="flex items-center gap-4 mt-2 flex-wrap">
            <span className="text-xs text-muted-foreground">Asset: <span className="text-foreground font-medium">{alert.assetId}</span></span>
            <span className="text-xs text-muted-foreground">Trigger: <span className="text-foreground">{alert.sensorTrigger}</span></span>
            <div className="flex items-center gap-1 ml-auto">
              <BrainCircuit className="w-3 h-3 text-primary" />
              <span className="text-xs font-medium text-primary">{alert.confidence}% AI confidence</span>
            </div>
          </div>
        </div>
      </div>
      <div className="flex gap-2 mt-3 pl-9 flex-wrap">
        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => onView(alert.assetId)}>
          <Eye className="w-3 h-3 mr-1" />View Asset
        </Button>
        {alert.status === 'active' && (
          <>
            <Button size="sm" variant="outline" className="h-7 text-xs text-warning border-warning/40" onClick={() => onAck(alert.id)}>
              <CheckCircle2 className="w-3 h-3 mr-1" />Acknowledge
            </Button>
            <Button size="sm" variant="outline" className="h-7 text-xs text-success border-success/40" onClick={() => onResolve(alert.id)}>
              <XCircle className="w-3 h-3 mr-1" />Resolve
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

function WorkOrderCard({ wo, onUpdate }: { wo: WorkOrder; onUpdate: () => void }) {
  const priorityColors: Record<string, string> = {
    critical: 'text-critical bg-critical/10 border-critical/30',
    high: 'text-warning bg-warning/10 border-warning/30',
    medium: 'text-primary bg-primary/10 border-primary/30',
    low: 'text-success bg-success/10 border-success/30',
  };
  const statusColors: Record<string, string> = {
    'pending': 'text-muted-foreground bg-muted border-border',
    'in-progress': 'text-primary bg-primary/10 border-primary/30',
    'completed': 'text-success bg-success/10 border-success/30',
    'cancelled': 'text-critical bg-critical/10 border-critical/30',
  };
  const daysUntilDue = Math.floor((wo.dueDate - Date.now()) / 86400000);

  return (
    <div className="card-elevated p-4">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-foreground">{wo.id}</span>
            <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-medium border", priorityColors[wo.priority])}>
              {wo.priority.toUpperCase()}
            </span>
            <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-medium border", statusColors[wo.status])}>
              {wo.status}
            </span>
          </div>
          <p className="text-sm font-medium text-foreground mt-1 line-clamp-1">{wo.title}</p>
          <p className="text-xs text-muted-foreground">{wo.assetName}</p>
        </div>
        <Badge variant="outline" className="text-[10px] capitalize flex-shrink-0">{wo.type}</Badge>
      </div>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <p className="text-[10px] text-muted-foreground">Assigned To</p>
          <div className="flex items-center gap-1 mt-0.5">
            <User className="w-3 h-3 text-muted-foreground" />
            <p className="text-xs font-medium text-foreground truncate">{wo.assignedTo}</p>
          </div>
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground">Due</p>
          <p className={cn("text-xs font-medium mt-0.5", daysUntilDue < 0 ? "text-critical" : daysUntilDue < 3 ? "text-warning" : "text-foreground")}>
            {daysUntilDue < 0 ? `${Math.abs(daysUntilDue)}d overdue` : daysUntilDue === 0 ? "Today" : `In ${daysUntilDue}d`}
          </p>
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground">Est. Hours</p>
          <p className="text-xs font-medium text-foreground">{wo.estimatedHours.toFixed(1)}h</p>
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground">Est. Cost</p>
          <p className="text-xs font-medium text-foreground">${wo.estimatedCost.toLocaleString()}</p>
        </div>
      </div>
      <Progress value={wo.status === 'completed' ? 100 : wo.status === 'in-progress' ? 50 : 0} className="h-1.5 mb-3" />
      <div className="flex gap-2">
        {wo.status === 'pending' && (
          <Button size="sm" variant="outline" className="h-7 text-xs" onClick={onUpdate}>
            <Play className="w-3 h-3 mr-1" />Start
          </Button>
        )}
        {wo.status === 'in-progress' && (
          <Button size="sm" variant="outline" className="h-7 text-xs text-success border-success/40" onClick={onUpdate}>
            <CheckCircle2 className="w-3 h-3 mr-1" />Complete
          </Button>
        )}
        <Button size="sm" variant="ghost" className="h-7 text-xs ml-auto text-muted-foreground">
          Details <ChevronRight className="w-3 h-3 ml-1" />
        </Button>
      </div>
    </div>
  );
}

export default function Alerts() {
  const navigate = useNavigate();
  const { assets, isLive, lastUpdated } = useSimulation();
  const { workOrders } = useWorkOrders();
  const [search, setSearch] = useState("");
  const [filterSeverity, setFilterSeverity] = useState("all");
  const [filterStatus, setFilterStatus] = useState("active");
  const [acknowledged, setAcknowledged] = useState<Set<string>>(new Set());
  const [resolvedSet, setResolvedSet] = useState<Set<string>>(new Set());
  const [isPaused, setIsPaused] = useState(false);

  const allAlerts = useMemo(() =>
    assets.flatMap(a => a.activeAlerts).filter(a => !resolvedSet.has(a.id)),
    [assets, resolvedSet]
  );

  const filteredAlerts = useMemo(() => {
    return allAlerts.filter(a => {
      const matchSearch = !search || a.assetName.toLowerCase().includes(search.toLowerCase()) || a.type.toLowerCase().includes(search.toLowerCase());
      const matchSeverity = filterSeverity === 'all' || a.severity === filterSeverity;
      const effectiveStatus = acknowledged.has(a.id) ? 'acknowledged' : a.status;
      const matchStatus = filterStatus === 'all' || effectiveStatus === filterStatus;
      return matchSearch && matchSeverity && matchStatus;
    });
  }, [allAlerts, search, filterSeverity, filterStatus, acknowledged]);

  const critCount = allAlerts.filter(a => a.severity === 'critical').length;
  const warnCount = allAlerts.filter(a => a.severity === 'warning').length;

  const handleAck = (id: string) => {
    setAcknowledged(prev => new Set([...prev, id]));
    toast.success("Alert acknowledged", { description: "Technician has been notified." });
  };
  const handleResolve = (id: string) => {
    setResolvedSet(prev => new Set([...prev, id]));
    toast.success("Alert resolved", { description: "Alert marked as resolved." });
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Alerts & Work Orders</h1>
            {isLive && !isPaused && (
              <span className="flex items-center gap-1.5 px-2.5 py-1 bg-critical/10 border border-critical/30 rounded-full text-xs font-medium text-critical">
                <LiveDot color="#ef4444" />
                LIVE
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            {critCount} critical · {warnCount} warnings · Updated {new Date(lastUpdated).toLocaleTimeString()}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setIsPaused(p => !p)}>
          {isPaused ? <Play className="w-4 h-4 mr-2" /> : <Pause className="w-4 h-4 mr-2" />}
          {isPaused ? 'Resume Live' : 'Pause Live'}
        </Button>
      </div>

      <Tabs defaultValue="alerts">
        <TabsList>
          <TabsTrigger value="alerts" className="gap-2">
            <Bell className="w-4 h-4" />
            Active Alerts
            {critCount > 0 && <Badge className="ml-1 bg-critical text-white text-[10px] h-4 px-1.5">{critCount}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="workorders" className="gap-2">
            <WrenchIcon className="w-4 h-4" />
            Work Orders
            <Badge variant="outline" className="ml-1 text-[10px] h-4 px-1.5">{workOrders.length}</Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="alerts" className="mt-5 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search alerts..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Select value={filterSeverity} onValueChange={setFilterSeverity}>
              <SelectTrigger className="w-full sm:w-36"><SelectValue placeholder="Severity" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severity</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full sm:w-36"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="acknowledged">Acknowledged</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Critical', count: filteredAlerts.filter(a => a.severity === 'critical').length, color: 'text-critical' },
              { label: 'Warning', count: filteredAlerts.filter(a => a.severity === 'warning').length, color: 'text-warning' },
              { label: 'Acknowledged', count: acknowledged.size, color: 'text-success' },
            ].map(s => (
              <div key={s.label} className="card-elevated p-3 text-center">
                <p className={cn("text-2xl font-bold", s.color)}>{s.count}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>

          {filteredAlerts.length === 0 ? (
            <div className="card-elevated p-12 text-center">
              <CheckCircle2 className="w-12 h-12 text-success mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-foreground">No alerts found</h3>
              <p className="text-muted-foreground text-sm mt-1">All systems operating within normal parameters</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredAlerts
                .sort((a, b) => {
                  const sev: Record<string, number> = { critical: 0, warning: 1, normal: 2 };
                  if (sev[a.severity] !== sev[b.severity]) return sev[a.severity] - sev[b.severity];
                  return b.timestamp - a.timestamp;
                })
                .map(alert => (
                  <AlertRow
                    key={alert.id}
                    alert={{ ...alert, status: acknowledged.has(alert.id) ? 'acknowledged' : alert.status }}
                    onAck={handleAck}
                    onResolve={handleResolve}
                    onView={(assetId) => navigate(`/assets/${assetId}`)}
                  />
                ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="workorders" className="mt-5 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search work orders..." className="pl-9" />
            </div>
            <Button size="sm">
              <WrenchIcon className="w-4 h-4 mr-2" />
              New Work Order
            </Button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total', count: workOrders.length, color: 'text-foreground' },
              { label: 'Pending', count: workOrders.filter(w => w.status === 'pending').length, color: 'text-warning' },
              { label: 'In Progress', count: workOrders.filter(w => w.status === 'in-progress').length, color: 'text-primary' },
              { label: 'Completed', count: workOrders.filter(w => w.status === 'completed').length, color: 'text-success' },
            ].map(s => (
              <div key={s.label} className="card-elevated p-3 text-center">
                <p className={cn("text-2xl font-bold", s.color)}>{s.count}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {workOrders.map(wo => (
              <WorkOrderCard key={wo.id} wo={wo} onUpdate={() => toast.success(`Work order ${wo.id} updated`)} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
