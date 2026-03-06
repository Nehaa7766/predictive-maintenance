import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  ArrowLeft, AlertTriangle, Wrench, UserPlus, ClipboardPlus, Activity,
  Thermometer, Zap, Clock, BrainCircuit, ChevronRight, CheckCircle2,
  TrendingUp, TrendingDown, RefreshCw, Info, Gauge, Cpu, Shield,
  BarChart3, Calendar, DollarSign, Settings2, XCircle, WrenchIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { HealthGauge } from "@/components/dashboard/HealthGauge";
import { SeverityBadge } from "@/components/dashboard/SeverityBadge";
import { RULGauge } from "@/components/dashboard/RULGauge";
import { DegradationCurve } from "@/components/dashboard/DegradationCurve";
import { useAsset, useLiveSensorChart } from "@/hooks/useSimulation";
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine
} from "recharts";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

function LiveDot({ color = "#22c55e" }: { color?: string }) {
  return (
    <span className="relative flex h-2 w-2">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: color }} />
      <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: color }} />
    </span>
  );
}

interface SensorCardProps {
  label: string;
  value: number;
  unit: string;
  icon: React.ReactNode;
  warnMax: number;
  critMax: number;
  color: string;
}

function SensorCard({ label, value, unit, icon, warnMax, critMax, color }: SensorCardProps) {
  const pct = Math.min((value / (critMax * 1.1)) * 100, 100);
  const status = value > critMax ? 'critical' : value > warnMax ? 'warning' : 'normal';
  return (
    <div className={cn(
      "p-4 rounded-xl border flex flex-col gap-3",
      status === 'critical' ? "bg-critical/5 border-critical/25" :
      status === 'warning' ? "bg-warning/5 border-warning/25" : "bg-card border-border"
    )}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-muted-foreground">{icon}<span className="text-xs font-medium">{label}</span></div>
        <LiveDot color={status === 'critical' ? '#ef4444' : status === 'warning' ? '#f59e0b' : '#22c55e'} />
      </div>
      <div className="flex items-end gap-1">
        <span className={cn("text-2xl font-bold", status === 'critical' ? "text-critical" : status === 'warning' ? "text-warning" : "text-foreground")}>
          {typeof value === 'number' ? value.toFixed(1) : value}
        </span>
        <span className="text-sm text-muted-foreground mb-0.5">{unit}</span>
      </div>
      <div>
        <Progress value={pct} className={cn("h-1.5", status === 'critical' ? "[&>div]:bg-critical" : status === 'warning' ? "[&>div]:bg-warning" : "[&>div]:bg-success")} />
        <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
          <span>0</span>
          <span className="text-warning">{warnMax}{unit}</span>
          <span className="text-critical">{critMax}{unit}</span>
        </div>
      </div>
    </div>
  );
}

export default function AssetDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const assetId = id ?? 'CMP-A3-001';
  const { asset, isLive } = useAsset(assetId);

  // Live chart data
  const vibChart = useLiveSensorChart(assetId, 'vibration', 24);
  const tempChart = useLiveSensorChart(assetId, 'temperature', 24);
  const currentChart = useLiveSensorChart(assetId, 'current', 24);
  const pressureChart = useLiveSensorChart(assetId, 'pressure', 24);

  if (!asset) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin text-primary mx-auto mb-2" />
          <p className="text-muted-foreground">Loading asset data...</p>
        </div>
      </div>
    );
  }

  const s = asset.sensors;
  const t = asset.thresholds;
  const rulDays = Math.floor(asset.rul / 24);
  const rulHoursRemainder = asset.rul % 24;

  const handleCreateWorkOrder = () => {
    toast.success("Work order created successfully", {
      description: `WO-${Math.floor(Math.random() * 9000 + 1000)} assigned to ${asset.technician}`,
    });
  };

  const handleAcknowledge = () => {
    toast.info("Alert acknowledged", {
      description: "Alert status updated. Technician notified.",
    });
  };

  const ChartCard = ({ title, icon, data, color, unit, warnMax, critMax }: {
    title: string; icon: React.ReactNode; data: { time: string; value: number }[];
    color: string; unit: string; warnMax?: number; critMax?: number;
  }) => (
    <div className="card-elevated p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">{icon}<h3 className="text-sm font-semibold text-foreground">{title}</h3></div>
        <div className="flex items-center gap-2">
          <LiveDot color={color} />
          <span className="text-xs text-muted-foreground">Live</span>
        </div>
      </div>
      <div className="h-44">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id={`grad-${title}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="time" fontSize={9} stroke="hsl(var(--muted-foreground))" interval="preserveStartEnd" />
            <YAxis fontSize={10} stroke="hsl(var(--muted-foreground))" unit={unit} />
            {warnMax && <ReferenceLine y={warnMax} stroke="#f59e0b" strokeDasharray="3 2" />}
            {critMax && <ReferenceLine y={critMax} stroke="#ef4444" strokeDasharray="3 2" />}
            <Tooltip
              contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 11 }}
              formatter={(v: number) => [`${v.toFixed(2)}${unit}`, title]}
            />
            <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2} fill={`url(#grad-${title})`} dot={false} animationDuration={300} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Back + Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate("/assets")}>
          <ArrowLeft className="w-4 h-4 mr-1" />
          Assets
        </Button>
        <span className="text-muted-foreground">/</span>
        <span className="text-sm font-medium text-foreground">{asset.name}</span>
      </div>

      {/* Asset Header Card */}
      <div className="card-elevated p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className={cn(
              "p-3 rounded-xl flex-shrink-0",
              asset.severity === 'critical' ? "bg-critical/10" :
              asset.severity === 'warning' ? "bg-warning/10" : "bg-success/10"
            )}>
              <Settings2 className={cn("w-6 h-6", asset.severity === 'critical' ? "text-critical" : asset.severity === 'warning' ? "text-warning" : "text-success")} />
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-xl lg:text-2xl font-bold text-foreground">{asset.name}</h1>
                <SeverityBadge severity={asset.severity} />
                {isLive && <span className="flex items-center gap-1.5 px-2 py-0.5 bg-success/10 border border-success/30 rounded-full text-[10px] font-medium text-success"><LiveDot color="#22c55e" /> LIVE</span>}
              </div>
              <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-1">
                {[
                  { label: 'Asset ID', value: asset.id },
                  { label: 'Location', value: asset.location },
                  { label: 'Model', value: asset.model },
                  { label: 'Manufacturer', value: asset.manufacturer },
                  { label: 'Serial No.', value: asset.serialNumber },
                  { label: 'Criticality', value: `${asset.criticality}/10`, highlight: true },
                  { label: 'Status', value: asset.status.toUpperCase() },
                  { label: 'Technician', value: asset.technician },
                ].map(f => (
                  <div key={f.label}>
                    <span className="text-[10px] text-muted-foreground">{f.label}</span>
                    <p className={cn("text-xs font-medium", f.highlight ? "text-critical" : "text-foreground")}>{f.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm">
              <UserPlus className="w-4 h-4 mr-2" />
              Assign Tech
            </Button>
            <Button size="sm" onClick={handleCreateWorkOrder}>
              <ClipboardPlus className="w-4 h-4 mr-2" />
              Create Work Order
            </Button>
            <Button variant="outline" size="sm" onClick={handleAcknowledge}>
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Acknowledge
            </Button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview">
        <TabsList className="mb-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="sensors">Live Sensors</TabsTrigger>
          <TabsTrigger value="ai">AI Analysis</TabsTrigger>
          <TabsTrigger value="history">Maintenance</TabsTrigger>
        </TabsList>

        {/* ── Overview Tab ────────────────────────────────────── */}
        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Left column */}
            <div className="space-y-5">
              {/* Health Score */}
              <div className="card-elevated p-5 text-center">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">Health Score</h3>
                <HealthGauge value={asset.healthScore} size="lg" />
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-[10px] text-muted-foreground">OEE</p>
                    <p className="text-lg font-bold text-primary">{asset.oee}%</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <p className="text-[10px] text-muted-foreground">Efficiency</p>
                    <p className="text-lg font-bold text-success">{asset.efficiency}%</p>
                  </div>
                </div>
              </div>

              {/* RUL & Failure Probability */}
              <div className="card-elevated p-5">
                <div className="flex items-center gap-2 mb-4">
                  <BrainCircuit className="w-5 h-5 text-primary" />
                  <h3 className="text-sm font-semibold text-foreground">AI Failure Prediction</h3>
                </div>
                <div className="space-y-4">
                  <div className={cn("p-3 rounded-lg border", asset.severity === 'critical' ? "bg-critical/5 border-critical/20" : "bg-warning/5 border-warning/20")}>
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-xs text-muted-foreground">Failure Probability</p>
                        <p className={cn("text-3xl font-bold mt-1", asset.aiPrediction.failureProbability > 70 ? "text-critical" : "text-warning")}>
                          {asset.aiPrediction.failureProbability}%
                        </p>
                      </div>
                      <Badge variant="outline" className="text-[10px]">{asset.aiPrediction.confidence}% conf.</Badge>
                    </div>
                    <Progress
                      value={asset.aiPrediction.failureProbability}
                      className={cn("h-2 mt-3", asset.aiPrediction.failureProbability > 70 ? "[&>div]:bg-critical" : "[&>div]:bg-warning")}
                    />
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50 border border-border">
                    <p className="text-xs text-muted-foreground mb-3">Remaining Useful Life</p>
                    <RULGauge rulHours={asset.rul} maxHours={2000} showDate />
                    <p className="text-xs text-muted-foreground mt-2">Model: {asset.aiPrediction.modelVersion}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50 border border-border">
                    <p className="text-xs text-muted-foreground">Failure Mode</p>
                    <p className="text-sm font-semibold text-foreground mt-1">{asset.aiPrediction.failureMode}</p>
                    <p className="text-xs text-muted-foreground capitalize mt-1">Trend: {asset.aiPrediction.degradationTrend}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Charts */}
            <div className="lg:col-span-2 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <ChartCard title="Vibration" icon={<Activity className="w-4 h-4 text-critical" />} data={vibChart} color="#ef4444" unit=" mm/s" warnMax={t.vibration.warningMax} critMax={t.vibration.max} />
                <ChartCard title="Temperature" icon={<Thermometer className="w-4 h-4 text-warning" />} data={tempChart} color="#f59e0b" unit="°C" warnMax={t.temperature.warningMax} critMax={t.temperature.max} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <ChartCard title="Current" icon={<Zap className="w-4 h-4 text-primary" />} data={currentChart} color="#3b82f6" unit="A" warnMax={t.current.warningMax} critMax={t.current.max} />
                <ChartCard title="Pressure" icon={<Gauge className="w-4 h-4 text-success" />} data={pressureChart} color="#22c55e" unit=" bar" warnMax={t.pressure.warningMax} critMax={t.pressure.max} />
              </div>

              {/* Active Alerts */}
              {asset.activeAlerts.length > 0 && (
                <div className="card-elevated p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <AlertTriangle className="w-5 h-5 text-critical" />
                    <h3 className="text-sm font-semibold text-foreground">Active Alerts ({asset.activeAlerts.length})</h3>
                  </div>
                  <div className="space-y-3">
                    {asset.activeAlerts.map(alert => (
                      <div key={alert.id} className={cn("flex gap-3 p-3 rounded-lg border", alert.severity === 'critical' ? "bg-critical/5 border-critical/20" : "bg-warning/5 border-warning/20")}>
                        <AlertTriangle className={cn("w-4 h-4 flex-shrink-0 mt-0.5", alert.severity === 'critical' ? "text-critical" : "text-warning")} />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium text-foreground">{alert.type}</span>
                            <SeverityBadge severity={alert.severity} size="sm" />
                            <span className="text-xs text-muted-foreground ml-auto">{alert.confidence}% conf</span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">{alert.message}</p>
                          <p className="text-[10px] text-muted-foreground mt-1">Trigger: {alert.sensorTrigger} · {new Date(alert.timestamp).toLocaleTimeString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        {/* ── Live Sensors Tab ─────────────────────────────────── */}
        <TabsContent value="sensors">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
            <SensorCard label="Vibration" value={s.vibration} unit=" mm/s" icon={<Activity className="w-4 h-4" />} warnMax={t.vibration.warningMax} critMax={t.vibration.max} color="#ef4444" />
            <SensorCard label="Temperature" value={s.temperature} unit="°C" icon={<Thermometer className="w-4 h-4" />} warnMax={t.temperature.warningMax} critMax={t.temperature.max} color="#f59e0b" />
            <SensorCard label="Pressure" value={s.pressure} unit=" bar" icon={<Gauge className="w-4 h-4" />} warnMax={t.pressure.warningMax} critMax={t.pressure.max} color="#22c55e" />
            <SensorCard label="Current" value={s.current} unit=" A" icon={<Zap className="w-4 h-4" />} warnMax={t.current.warningMax} critMax={t.current.max} color="#3b82f6" />
            <SensorCard label="RPM" value={s.rpm} unit=" rpm" icon={<RefreshCw className="w-4 h-4" />} warnMax={t.rpm.warningMax} critMax={t.rpm.max} color="#8b5cf6" />
            <SensorCard label="Oil Level" value={s.oilLevel} unit="%" icon={<Shield className="w-4 h-4" />} warnMax={40} critMax={20} color="#06b6d4" />
            <SensorCard label="Voltage" value={s.voltage} unit=" V" icon={<Zap className="w-4 h-4" />} warnMax={420} critMax={440} color="#ec4899" />
            <SensorCard label="Power Factor" value={s.powerFactor} unit="" icon={<BarChart3 className="w-4 h-4" />} warnMax={0.85} critMax={0.75} color="#10b981" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <ChartCard title="Vibration (Live)" icon={<Activity className="w-4 h-4 text-critical" />} data={vibChart} color="#ef4444" unit=" mm/s" warnMax={t.vibration.warningMax} critMax={t.vibration.max} />
            <ChartCard title="Temperature (Live)" icon={<Thermometer className="w-4 h-4 text-warning" />} data={tempChart} color="#f59e0b" unit="°C" warnMax={t.temperature.warningMax} critMax={t.temperature.max} />
            <ChartCard title="Current Draw (Live)" icon={<Zap className="w-4 h-4 text-primary" />} data={currentChart} color="#3b82f6" unit="A" warnMax={t.current.warningMax} critMax={t.current.max} />
            <ChartCard title="Pressure (Live)" icon={<Gauge className="w-4 h-4 text-success" />} data={pressureChart} color="#22c55e" unit=" bar" warnMax={t.pressure.warningMax} critMax={t.pressure.max} />
          </div>
        </TabsContent>

        {/* ── AI Analysis Tab ──────────────────────────────────── */}
        <TabsContent value="ai">
          {/* Degradation curve – full width */}
          <div className="card-elevated p-5 mb-5">
            <DegradationCurve
              assetId={asset.id}
              currentHealth={asset.healthScore}
              degradationRate={asset.degradationRate}
              rulHours={asset.rul}
            />
            <div className="mt-4">
              <RULGauge rulHours={asset.rul} maxHours={2000} />
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Recommendations */}
            <div className="card-elevated p-5">
              <div className="flex items-center gap-2 mb-4">
                <BrainCircuit className="w-5 h-5 text-primary" />
                <h3 className="text-base font-semibold text-foreground">AI Maintenance Recommendations</h3>
              </div>
              <div className="space-y-3">
                {asset.aiPrediction.recommendations.map(rec => (
                  <div key={rec.id} className="flex gap-3 p-3 bg-muted/40 rounded-lg border border-border">
                    <div className={cn(
                      "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0",
                      rec.priority === 'immediate' ? "bg-critical text-white" :
                      rec.priority === 'high' ? "bg-warning text-white" : "bg-primary text-white"
                    )}>
                      {rec.step}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium text-foreground">{rec.action}</p>
                        <Badge className={cn("text-[10px] flex-shrink-0",
                          rec.priority === 'immediate' ? "bg-critical/10 text-critical border-critical/30" :
                          rec.priority === 'high' ? "bg-warning/10 text-warning border-warning/30" :
                          "bg-primary/10 text-primary border-primary/30"
                        )} variant="outline">
                          {rec.priority}
                        </Badge>
                      </div>
                      <div className="flex gap-4 mt-1.5 text-xs text-muted-foreground">
                        <span>⏱ {rec.estimatedTime}</span>
                        <span>💰 ${rec.estimatedCost.toLocaleString()}</span>
                      </div>
                      <p className="text-xs text-success mt-1">Impact: {rec.impact}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Root Cause Analysis */}
            <div className="space-y-5">
              <div className="card-elevated p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Info className="w-5 h-5 text-warning" />
                  <h3 className="text-base font-semibold text-foreground">Root Cause Analysis</h3>
                </div>
                <div className="space-y-2">
                  {asset.aiPrediction.rootCauses.map((cause, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-warning/5 border border-warning/20 rounded-lg">
                      <div className="w-2 h-2 rounded-full bg-warning flex-shrink-0" />
                      <p className="text-sm text-foreground">{cause}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card-elevated p-5">
                <h3 className="text-base font-semibold text-foreground mb-4">AI Model Details</h3>
                <div className="space-y-3">
                  {[
                    { label: 'Model Version', value: asset.aiPrediction.modelVersion },
                    { label: 'Anomaly Score', value: `${asset.aiPrediction.anomalyScore}/100` },
                    { label: 'Degradation Trend', value: asset.aiPrediction.degradationTrend },
                    { label: 'Confidence', value: `${asset.aiPrediction.confidence}%` },
                    { label: 'Last Inference', value: new Date(asset.aiPrediction.lastUpdated).toLocaleTimeString() },
                  ].map(row => (
                    <div key={row.label} className="flex justify-between items-center py-2 border-b border-border/50 last:border-0">
                      <span className="text-sm text-muted-foreground">{row.label}</span>
                      <span className="text-sm font-medium text-foreground">{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card-elevated p-5">
                <h3 className="text-base font-semibold text-foreground mb-4">Cost Impact Analysis</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Estimated repair cost</span>
                    <span className="text-sm font-bold text-foreground">
                      ${asset.aiPrediction.recommendations.reduce((s, r) => s + r.estimatedCost, 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Cost if failure undetected</span>
                    <span className="text-sm font-bold text-critical">
                      ${(asset.aiPrediction.recommendations.reduce((s, r) => s + r.estimatedCost, 0) * 4.5).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-border">
                    <span className="text-sm font-medium text-foreground">Potential Savings</span>
                    <span className="text-base font-bold text-success">
                      ${(asset.aiPrediction.recommendations.reduce((s, r) => s + r.estimatedCost, 0) * 3.5).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* ── Maintenance History Tab ─────────────────────────── */}
        <TabsContent value="history">
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Total Hours', value: asset.operatingHours.toLocaleString(), icon: <Clock className="w-4 h-4 text-primary" /> },
                { label: 'Total Cost', value: `$${asset.totalMaintenanceCost.toLocaleString()}`, icon: <DollarSign className="w-4 h-4 text-success" /> },
                { label: 'Last Service', value: asset.lastMaintenance, icon: <Calendar className="w-4 h-4 text-warning" /> },
                { label: 'Next Service', value: asset.nextScheduledMaintenance, icon: <Calendar className="w-4 h-4 text-primary" /> },
              ].map(stat => (
                <div key={stat.label} className="card-elevated p-4 flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-muted">{stat.icon}</div>
                  <div>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                    <p className="text-sm font-bold text-foreground">{stat.value}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="card-elevated overflow-hidden">
              <div className="p-4 border-b border-border">
                <h3 className="text-base font-semibold text-foreground">Maintenance History</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      {['Date', 'Type', 'Technician', 'Duration', 'Cost', 'Parts Replaced'].map(h => (
                        <th key={h} className="px-4 py-3 text-xs font-medium text-muted-foreground text-left whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {asset.maintenanceHistory
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .map(record => (
                        <tr key={record.id} className="hover:bg-muted/30 transition-colors">
                          <td className="px-4 py-3 text-sm text-foreground">{record.date}</td>
                          <td className="px-4 py-3">
                            <Badge variant="outline" className="text-[10px] capitalize">{record.type}</Badge>
                          </td>
                          <td className="px-4 py-3 text-sm text-foreground">{record.technician}</td>
                          <td className="px-4 py-3 text-sm text-foreground">{record.duration}h</td>
                          <td className="px-4 py-3 text-sm font-medium text-foreground">${record.cost.toLocaleString()}</td>
                          <td className="px-4 py-3 text-xs text-muted-foreground">{record.partsReplaced.join(', ')}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
