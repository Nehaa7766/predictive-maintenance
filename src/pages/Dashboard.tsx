import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity, AlertTriangle, Clock, Download, Shield, TrendingDown, TrendingUp,
  Zap, Cpu, Wifi, BarChart2, RefreshCw, ChevronRight, BrainCircuit, Gauge,
  Factory, CheckCircle2, XCircle, WrenchIcon, Eye
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { KPICard } from "@/components/dashboard/KPICard";
import { HealthGauge } from "@/components/dashboard/HealthGauge";
import { SeverityBadge } from "@/components/dashboard/SeverityBadge";
import { useSimulation } from "@/hooks/useSimulation";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine,
} from "recharts";
import { cn } from "@/lib/utils";

// Rolling health chart data
const MAX_HISTORY = 20;

function LiveDot({ color = "#22c55e" }: { color?: string }) {
  return (
    <span className="relative flex h-2.5 w-2.5">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: color }} />
      <span className="relative inline-flex rounded-full h-2.5 w-2.5" style={{ backgroundColor: color }} />
    </span>
  );
}

function StatusIcon({ status }: { status: string }) {
  if (status === 'running') return <CheckCircle2 className="w-3.5 h-3.5 text-success" />;
  if (status === 'maintenance') return <WrenchIcon className="w-3.5 h-3.5 text-warning" />;
  if (status === 'offline') return <XCircle className="w-3.5 h-3.5 text-critical" />;
  return <Clock className="w-3.5 h-3.5 text-muted-foreground" />;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { assets, systemMetrics, fleetInsights, isLive, lastUpdated } = useSimulation();
  const [healthHistory, setHealthHistory] = useState<Array<{ time: string; health: number }>>([]);
  const [alertHistory] = useState(() =>
    Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i));
      return {
        date: d.toLocaleDateString('en-US', { weekday: 'short' }),
        critical: Math.floor(Math.random() * 5) + 1,
        warning: Math.floor(Math.random() * 8) + 3,
        normal: Math.floor(Math.random() * 12) + 5,
      };
    })
  );
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const t = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setHealthHistory(prev => {
      const next = [...prev, { time: t, health: systemMetrics.overallHealth }];
      return next.length > MAX_HISTORY ? next.slice(-MAX_HISTORY) : next;
    });
    setTick(n => n + 1);
  }, [systemMetrics.overallHealth, lastUpdated]);

  const criticalAssets = assets.filter(a => a.severity === 'critical').slice(0, 5);
  const warningAssets = assets.filter(a => a.severity === 'warning').slice(0, 3);

  const assetHealthDist = [
    { name: 'Healthy', value: assets.filter(a => a.severity === 'normal').length, color: '#22c55e' },
    { name: 'Warning', value: assets.filter(a => a.severity === 'warning').length, color: '#f59e0b' },
    { name: 'Critical', value: assets.filter(a => a.severity === 'critical').length, color: '#ef4444' },
  ];

  const criticalAlertCount = assets.flatMap(a => a.activeAlerts).filter(a => a.severity === 'critical').length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Operations Dashboard</h1>
            {isLive && (
              <span className="flex items-center gap-1.5 px-2.5 py-1 bg-success/10 border border-success/30 rounded-full text-xs font-medium text-success">
                <LiveDot color="#22c55e" />
                LIVE
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time AI-powered asset health monitoring &amp; predictive analytics
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground hidden sm:block">
            Updated {new Date(lastUpdated).toLocaleTimeString()}
          </span>
          <Button variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        <KPICard
          title="Fleet Health"
          value={`${systemMetrics.overallHealth}`}
          subtitle="Score out of 100"
          icon={Shield}
          variant={systemMetrics.overallHealth > 75 ? "success" : systemMetrics.overallHealth > 50 ? "warning" : "critical"}
          trend={{ value: 1.8, isPositive: true }}
        />
        <KPICard
          title="Active Alerts"
          value={systemMetrics.criticalAlerts + systemMetrics.warningAlerts}
          subtitle={`${systemMetrics.criticalAlerts} Critical · ${systemMetrics.warningAlerts} Warning`}
          icon={AlertTriangle}
          variant={systemMetrics.criticalAlerts > 0 ? "critical" : "warning"}
        />
        <KPICard
          title="Assets at Risk"
          value={systemMetrics.assetsAtRisk}
          subtitle="Next 7 days prediction"
          icon={TrendingDown}
          variant="warning"
        />
        <KPICard
          title="Downtime Risk"
          value={`${systemMetrics.downtimeRisk}h`}
          subtitle="Estimated exposure"
          icon={Clock}
          variant={systemMetrics.downtimeRisk > 30 ? "critical" : "warning"}
        />
        <KPICard
          title="MTBF"
          value={`${systemMetrics.mtbf}h`}
          subtitle="Mean time between failures"
          icon={TrendingUp}
          variant="success"
          trend={{ value: 4.2, isPositive: true }}
        />
        <KPICard
          title="AI Accuracy"
          value={`${systemMetrics.predictionsAccuracy}%`}
          subtitle="Prediction model accuracy"
          icon={BrainCircuit}
          variant="success"
        />
      </div>

      {/* Secondary Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Assets Running', value: systemMetrics.assetsRunning, total: systemMetrics.totalAssets, color: 'bg-success', icon: <CheckCircle2 className="w-4 h-4 text-success" /> },
          { label: 'In Maintenance', value: systemMetrics.assetsInMaintenance, total: systemMetrics.totalAssets, color: 'bg-warning', icon: <WrenchIcon className="w-4 h-4 text-warning" /> },
          { label: 'OEE', value: `${systemMetrics.oee}%`, total: null, color: 'bg-primary', icon: <Gauge className="w-4 h-4 text-primary" /> },
          { label: 'Cost Saved (MTD)', value: `$${(systemMetrics.costSavingsThisMonth / 1000).toFixed(0)}K`, total: null, color: 'bg-success', icon: <TrendingUp className="w-4 h-4 text-success" /> },
        ].map((stat, i) => (
          <div key={i} className="card-elevated p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-muted">{stat.icon}</div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p className="text-xl font-bold text-foreground">{stat.value}</p>
              {stat.total && (
                <Progress value={(stat.value as number / stat.total) * 100} className="h-1 mt-1" />
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left: Charts */}
        <div className="xl:col-span-2 space-y-6">
          {/* Health Trend + Gauge */}
          <div className="card-elevated p-5">
            <div className="flex flex-col lg:flex-row lg:items-start gap-6">
              {/* Gauge */}
              <div className="flex flex-col items-center gap-3 flex-shrink-0">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Fleet Health Score</h3>
                <HealthGauge value={systemMetrics.overallHealth} size="lg" />
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-success" />
                  <span className="text-xs text-muted-foreground">
                    {systemMetrics.overallHealth > 75 ? 'Operating Normally' : systemMetrics.overallHealth > 50 ? 'Attention Required' : 'Critical Status'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-3 w-full mt-2">
                  {assetHealthDist.map(d => (
                    <div key={d.name} className="text-center">
                      <div className="text-lg font-bold" style={{ color: d.color }}>{d.value}</div>
                      <div className="text-[10px] text-muted-foreground">{d.name}</div>
                    </div>
                  ))}
                </div>
              </div>
              {/* Live Health Trend */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-foreground">Live Health Trend</h3>
                  <LiveDot color="#3b82f6" />
                </div>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={healthHistory}>
                      <defs>
                        <linearGradient id="healthGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={10} tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis domain={[40, 100]} stroke="hsl(var(--muted-foreground))" fontSize={11} />
                      <ReferenceLine y={75} stroke="hsl(var(--success))" strokeDasharray="4 2" label={{ value: 'Target', position: 'right', fontSize: 10, fill: 'hsl(var(--success))' }} />
                      <ReferenceLine y={50} stroke="hsl(var(--critical))" strokeDasharray="4 2" label={{ value: 'Alert', position: 'right', fontSize: 10, fill: 'hsl(var(--critical))' }} />
                      <Tooltip
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 12 }}
                        formatter={(v: number) => [`${v}`, 'Health Score']}
                      />
                      <Area type="monotone" dataKey="health" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#healthGrad)" dot={false} animationDuration={300} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>

          {/* Alert Trend */}
          <div className="card-elevated p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-foreground">7-Day Alert Trend</h3>
              <div className="flex gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-critical inline-block" />Critical</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-warning inline-block" />Warning</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-success inline-block" />Normal</span>
              </div>
            </div>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={alertHistory} barSize={18}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="critical" stackId="a" fill="hsl(var(--critical))" name="Critical" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="warning" stackId="a" fill="hsl(var(--warning))" name="Warning" />
                  <Bar dataKey="normal" stackId="a" fill="hsl(var(--success))" name="Normal" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI Fleet Insights */}
          <div className="card-elevated p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <BrainCircuit className="w-5 h-5 text-primary" />
                <h3 className="text-base font-semibold text-foreground">AI Fleet Insights</h3>
              </div>
              <Badge variant="outline" className="text-xs">
                <Cpu className="w-3 h-3 mr-1" />
                Model v3.4.1
              </Badge>
            </div>
            <div className="space-y-3">
              {fleetInsights.map(insight => (
                <div
                  key={insight.id}
                  className={cn(
                    "flex items-start gap-3 p-3 rounded-lg border",
                    insight.severity === 'critical' ? "bg-critical/5 border-critical/20" :
                    insight.severity === 'warning' ? "bg-warning/5 border-warning/20" :
                    "bg-muted/50 border-border"
                  )}
                >
                  <div className={cn(
                    "p-1.5 rounded-lg flex-shrink-0",
                    insight.severity === 'critical' ? "bg-critical/10" :
                    insight.severity === 'warning' ? "bg-warning/10" : "bg-primary/10"
                  )}>
                    <BrainCircuit className={cn(
                      "w-4 h-4",
                      insight.severity === 'critical' ? "text-critical" :
                      insight.severity === 'warning' ? "text-warning" : "text-primary"
                    )} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-foreground">{insight.title}</span>
                      <SeverityBadge severity={insight.severity} size="sm" />
                      <span className="text-xs text-muted-foreground ml-auto">{insight.confidence}% confidence</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{insight.description}</p>
                    {insight.potentialSavings && (
                      <span className="text-xs font-medium text-success mt-1 inline-block">
                        Potential savings: ${insight.potentialSavings.toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Critical Alerts + Asset Status */}
        <div className="space-y-6">
          {/* Critical Assets */}
          <div className="card-elevated p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-foreground">Critical Assets</h3>
              <Badge className="bg-critical/10 text-critical border-critical/30 text-xs">
                {criticalAlertCount} alerts
              </Badge>
            </div>
            <div className="space-y-3">
              {criticalAssets.map(asset => (
                <button
                  key={asset.id}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer border border-border/50 hover:border-border text-left"
                  onClick={() => navigate(`/assets/${asset.id}`)}
                >
                  <HealthGauge value={asset.healthScore} size="sm" showLabel={false} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground truncate">{asset.name}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-muted-foreground">{asset.id}</span>
                      <SeverityBadge severity={asset.severity} size="sm" />
                    </div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className={cn("h-full rounded-full", asset.severity === 'critical' ? "bg-critical" : asset.severity === 'warning' ? "bg-warning" : "bg-success")}
                          style={{ width: `${asset.healthScore}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium text-foreground">{asset.healthScore}</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                </button>
              ))}
            </div>
            <Button variant="outline" className="w-full mt-3 text-sm" onClick={() => navigate('/assets')}>
              <Eye className="w-4 h-4 mr-2" />
              View All Assets
            </Button>
          </div>

          {/* Live Asset Status Feed */}
          <div className="card-elevated p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-foreground">Live Status Feed</h3>
              <LiveDot color="#22c55e" />
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {assets.slice(0, 8).map(asset => (
                <div
                  key={asset.id}
                  className="flex items-center gap-3 py-2 border-b border-border/50 last:border-0 cursor-pointer hover:bg-muted/30 px-1 rounded transition-colors"
                  onClick={() => navigate(`/assets/${asset.id}`)}
                >
                  <StatusIcon status={asset.status} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">{asset.name}</p>
                    <p className="text-[10px] text-muted-foreground">{asset.location}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className={cn("text-xs font-bold", asset.severity === 'critical' ? "text-critical" : asset.severity === 'warning' ? "text-warning" : "text-success")}>
                      {asset.healthScore}
                    </p>
                    <p className="text-[10px] text-muted-foreground">{asset.sensors.temperature.toFixed(1)}°C</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="card-elevated p-5">
            <h3 className="text-base font-semibold text-foreground mb-4">Performance KPIs</h3>
            <div className="space-y-4">
              {[
                { label: 'MTTR', value: `${systemMetrics.mttr}h`, sub: 'Mean time to repair', color: 'text-primary' },
                { label: 'Compliance', value: `${systemMetrics.maintenanceComplianceRate}%`, sub: 'Maintenance compliance', color: 'text-success' },
                { label: 'Work Orders', value: systemMetrics.activeWorkOrders, sub: 'Active work orders', color: 'text-warning' },
              ].map(kpi => (
                <div key={kpi.label} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">{kpi.label}</p>
                    <p className="text-xs text-muted-foreground">{kpi.sub}</p>
                  </div>
                  <span className={cn("text-2xl font-bold", kpi.color)}>{kpi.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Maintenance */}
          <div className="card-elevated p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-semibold text-foreground">Next Maintenance Due</h3>
              <button
                className="text-xs text-primary hover:underline"
                onClick={() => navigate('/scheduler')}
              >View All</button>
            </div>
            <div className="space-y-2">
              {assets
                .map(a => ({ name: a.name, id: a.id, date: a.nextScheduledMaintenance, severity: a.severity }))
                .sort((a, b) => a.date.localeCompare(b.date))
                .slice(0, 4)
                .map(a => {
                  const daysOut = Math.floor((new Date(a.date).getTime() - Date.now()) / 86_400_000);
                  return (
                    <div key={a.id} className="flex items-center justify-between py-1.5 border-b border-border/50 last:border-0">
                      <div>
                        <p className="text-xs font-medium text-foreground truncate max-w-[140px]">{a.name}</p>
                        <p className="text-[10px] text-muted-foreground">{a.date}</p>
                      </div>
                      <span className={cn(
                        "text-xs font-semibold",
                        daysOut < 0 ? "text-critical" : daysOut < 7 ? "text-warning" : "text-muted-foreground"
                      )}>
                        {daysOut < 0 ? `${Math.abs(daysOut)}d overdue` : daysOut === 0 ? "Today" : `${daysOut}d`}
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
