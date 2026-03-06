import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Download, Filter, Search, ChevronLeft, ChevronRight, Activity,
  Thermometer, Zap, RefreshCw, SlidersHorizontal, Eye, BrainCircuit,
  CheckCircle2, XCircle, WrenchIcon, Clock, LayoutGrid, LayoutList
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { HealthGauge } from "@/components/dashboard/HealthGauge";
import { SeverityBadge } from "@/components/dashboard/SeverityBadge";
import { useSimulation } from "@/hooks/useSimulation";
import { cn } from "@/lib/utils";
import type { Asset } from "@/types";

const PAGE_SIZE = 8;

function LiveDot({ color = "#22c55e" }: { color?: string }) {
  return (
    <span className="relative flex h-2 w-2">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: color }} />
      <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: color }} />
    </span>
  );
}

function StatusBadge({ status }: { status: Asset['status'] }) {
  const map: Record<string, { label: string; icon: React.ReactNode; cls: string }> = {
    running: { label: 'Running', icon: <CheckCircle2 className="w-3 h-3" />, cls: 'text-success bg-success/10 border-success/30' },
    maintenance: { label: 'Maintenance', icon: <WrenchIcon className="w-3 h-3" />, cls: 'text-warning bg-warning/10 border-warning/30' },
    offline: { label: 'Offline', icon: <XCircle className="w-3 h-3" />, cls: 'text-critical bg-critical/10 border-critical/30' },
    idle: { label: 'Idle', icon: <Clock className="w-3 h-3" />, cls: 'text-muted-foreground bg-muted border-border' },
  };
  const s = map[status] ?? map.idle;
  return (
    <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border", s.cls)}>
      {s.icon}{s.label}
    </span>
  );
}

function AssetCard({ asset, onClick }: { asset: Asset; onClick: () => void }) {
  return (
    <div
      className={cn(
        "card-elevated p-4 cursor-pointer hover:shadow-md transition-all border-l-4",
        asset.severity === 'critical' ? "border-l-critical" :
        asset.severity === 'warning' ? "border-l-warning" : "border-l-success"
      )}
      onClick={onClick}
    >
      <div className="flex items-start gap-3 mb-3">
        <HealthGauge value={asset.healthScore} size="sm" showLabel={false} />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-semibold text-foreground leading-tight">{asset.name}</p>
            <SeverityBadge severity={asset.severity} size="sm" />
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">{asset.id}</p>
          <p className="text-xs text-muted-foreground">{asset.location}</p>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <StatusBadge status={asset.status} />
            <span className="text-[10px] text-muted-foreground">{asset.type}</span>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 mt-3">
        <div className="text-center p-2 bg-muted/50 rounded-lg">
          <p className="text-[10px] text-muted-foreground">Health</p>
          <p className={cn("text-sm font-bold", asset.severity === 'critical' ? "text-critical" : asset.severity === 'warning' ? "text-warning" : "text-success")}>{asset.healthScore}</p>
        </div>
        <div className="text-center p-2 bg-muted/50 rounded-lg">
          <p className="text-[10px] text-muted-foreground">Failure %</p>
          <p className={cn("text-sm font-bold", asset.failureProbability > 60 ? "text-critical" : asset.failureProbability > 30 ? "text-warning" : "text-success")}>{asset.failureProbability}%</p>
        </div>
        <div className="text-center p-2 bg-muted/50 rounded-lg">
          <p className="text-[10px] text-muted-foreground">RUL</p>
          <p className="text-sm font-bold text-foreground">
            {asset.rul < 24 ? `${asset.rul}h` : `${Math.floor(asset.rul / 24)}d`}
          </p>
        </div>
      </div>
      <div className="flex gap-3 mt-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1"><Thermometer className="w-3 h-3" />{asset.sensors.temperature.toFixed(1)}°C</span>
        <span className="flex items-center gap-1"><Activity className="w-3 h-3" />{asset.sensors.vibration.toFixed(2)} mm/s</span>
        <span className="flex items-center gap-1"><Zap className="w-3 h-3" />{asset.sensors.current.toFixed(1)}A</span>
      </div>
    </div>
  );
}

export default function Assets() {
  const navigate = useNavigate();
  const { assets, isLive, lastUpdated } = useSimulation();
  const [search, setSearch] = useState("");
  const [filterPlant, setFilterPlant] = useState("all");
  const [filterSeverity, setFilterSeverity] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  const filtered = useMemo(() => {
    return assets.filter(a => {
      const matchSearch = !search || a.name.toLowerCase().includes(search.toLowerCase()) || a.id.toLowerCase().includes(search.toLowerCase());
      const matchPlant = filterPlant === 'all' || a.plant === filterPlant;
      const matchSeverity = filterSeverity === 'all' || a.severity === filterSeverity;
      const matchStatus = filterStatus === 'all' || a.status === filterStatus;
      return matchSearch && matchPlant && matchSeverity && matchStatus;
    });
  }, [assets, search, filterPlant, filterSeverity, filterStatus]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const plants = [...new Set(assets.map(a => a.plant))];

  const critCount = filtered.filter(a => a.severity === 'critical').length;
  const warnCount = filtered.filter(a => a.severity === 'warning').length;
  const normCount = filtered.filter(a => a.severity === 'normal').length;

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Asset Registry</h1>
            {isLive && (
              <span className="flex items-center gap-1.5 px-2.5 py-1 bg-success/10 border border-success/30 rounded-full text-xs font-medium text-success">
                <LiveDot color="#22c55e" />
                LIVE
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            {assets.length} assets monitored · Updated {new Date(lastUpdated).toLocaleTimeString()}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setViewMode(v => v === 'table' ? 'grid' : 'table')}>
            {viewMode === 'table' ? <LayoutGrid className="w-4 h-4 mr-2" /> : <LayoutList className="w-4 h-4 mr-2" />}
            {viewMode === 'table' ? 'Grid' : 'Table'}
          </Button>
          <Button size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Summary Chips */}
      <div className="flex flex-wrap gap-3">
        {[
          { label: 'Critical', count: critCount, color: 'bg-critical/10 text-critical border-critical/30', dot: '#ef4444' },
          { label: 'Warning', count: warnCount, color: 'bg-warning/10 text-warning border-warning/30', dot: '#f59e0b' },
          { label: 'Healthy', count: normCount, color: 'bg-success/10 text-success border-success/30', dot: '#22c55e' },
          { label: 'Running', count: assets.filter(a => a.status === 'running').length, color: 'bg-primary/10 text-primary border-primary/30', dot: '#3b82f6' },
        ].map(chip => (
          <span key={chip.label} className={cn("inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border", chip.color)}>
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: chip.dot }} />
            {chip.count} {chip.label}
          </span>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or ID..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="pl-9"
          />
        </div>
        <Select value={filterPlant} onValueChange={v => { setFilterPlant(v); setPage(1); }}>
          <SelectTrigger className="w-full sm:w-36">
            <SelectValue placeholder="Plant" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Plants</SelectItem>
            {plants.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterSeverity} onValueChange={v => { setFilterSeverity(v); setPage(1); }}>
          <SelectTrigger className="w-full sm:w-36">
            <SelectValue placeholder="Severity" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Severity</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="warning">Warning</SelectItem>
            <SelectItem value="normal">Normal</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={v => { setFilterStatus(v); setPage(1); }}>
          <SelectTrigger className="w-full sm:w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="running">Running</SelectItem>
            <SelectItem value="maintenance">Maintenance</SelectItem>
            <SelectItem value="offline">Offline</SelectItem>
            <SelectItem value="idle">Idle</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Grid View */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {paginated.map(asset => (
            <AssetCard key={asset.id} asset={asset} onClick={() => navigate(`/assets/${asset.id}`)} />
          ))}
        </div>
      ) : (
        /* Table View */
        <div className="card-elevated overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50 border-b border-border">
                <tr>
                  {['Asset', 'Location', 'Status', 'Health', 'Failure Risk', 'RUL', 'Temp', 'Vibration', 'AI Prediction', 'Last Service', ''].map(h => (
                    <th key={h} className="px-4 py-3 text-xs font-semibold text-muted-foreground text-left whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginated.map(asset => (
                  <tr
                    key={asset.id}
                    className="hover:bg-muted/30 cursor-pointer transition-colors"
                    onClick={() => navigate(`/assets/${asset.id}`)}
                  >
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-sm font-semibold text-foreground">{asset.name}</p>
                        <p className="text-xs text-muted-foreground">{asset.id}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-foreground">{asset.plant}</p>
                      <p className="text-xs text-muted-foreground">{asset.line}</p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={asset.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <HealthGauge value={asset.healthScore} size="sm" showLabel={false} />
                        <div>
                          <p className={cn("text-sm font-bold", asset.severity === 'critical' ? "text-critical" : asset.severity === 'warning' ? "text-warning" : "text-success")}>
                            {asset.healthScore}
                          </p>
                          <SeverityBadge severity={asset.severity} size="sm" />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <p className={cn("text-sm font-bold", asset.failureProbability > 60 ? "text-critical" : asset.failureProbability > 30 ? "text-warning" : "text-success")}>
                          {asset.failureProbability}%
                        </p>
                        <div className="w-16 h-1.5 bg-muted rounded-full mt-1">
                          <div
                            className={cn("h-full rounded-full", asset.failureProbability > 60 ? "bg-critical" : asset.failureProbability > 30 ? "bg-warning" : "bg-success")}
                            style={{ width: `${asset.failureProbability}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-foreground">
                        {asset.rul < 24 ? `${asset.rul}h` : `${Math.floor(asset.rul / 24)}d`}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Thermometer className="w-3 h-3 text-warning" />
                        <span className={cn("text-sm", asset.sensors.temperature > asset.thresholds.temperature.warningMax ? "text-warning font-medium" : "text-foreground")}>
                          {asset.sensors.temperature.toFixed(1)}°C
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Activity className="w-3 h-3 text-primary" />
                        <span className={cn("text-sm", asset.sensors.vibration > asset.thresholds.vibration.warningMax ? "text-critical font-medium" : "text-foreground")}>
                          {asset.sensors.vibration.toFixed(2)}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <BrainCircuit className="w-3.5 h-3.5 text-primary" />
                        <span className="text-xs text-foreground">{asset.aiPrediction.failureMode}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs text-muted-foreground">{asset.lastMaintenance}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                        <Eye className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm text-muted-foreground">
        <span>
          Showing {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} assets
        </span>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
            <Button
              key={p}
              variant={p === page ? "default" : "outline"}
              size="sm"
              className="w-8 h-8 p-0"
              onClick={() => setPage(p)}
            >
              {p}
            </Button>
          ))}
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
