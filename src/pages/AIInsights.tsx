import { useState, useEffect } from "react";
import {
  BrainCircuit, TrendingDown, TrendingUp, AlertTriangle, CheckCircle2,
  Clock, Activity, Zap, Shield, Target, BarChart3, Cpu, ArrowRight,
  RefreshCw, Sparkles, Network, GitBranch, Eye, ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SeverityBadge } from "@/components/dashboard/SeverityBadge";
import { useSimulation } from "@/hooks/useSimulation";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, AreaChart, Area, ScatterChart, Scatter, ZAxis,
  PieChart, Pie, Cell, Legend, BarChart, Bar
} from "recharts";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

function LiveDot({ color = "#22c55e" }: { color?: string }) {
  return (
    <span className="relative flex h-2 w-2">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: color }} />
      <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: color }} />
    </span>
  );
}

const MODEL_METRICS = [
  { metric: 'Accuracy', value: 96.4, target: 95 },
  { metric: 'Precision', value: 94.1, target: 90 },
  { metric: 'Recall', value: 97.8, target: 95 },
  { metric: 'F1 Score', value: 95.9, target: 92 },
  { metric: 'AUC-ROC', value: 98.3, target: 95 },
];

const PREDICTION_HISTORY = Array.from({ length: 12 }, (_, i) => ({
  month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i],
  predicted: Math.floor(Math.random() * 15) + 10,
  actual: Math.floor(Math.random() * 12) + 8,
  prevented: Math.floor(Math.random() * 10) + 5,
}));

const FAILURE_MODE_DATA = [
  { name: 'Bearing Wear', count: 34, color: '#ef4444' },
  { name: 'Thermal Stress', count: 22, color: '#f59e0b' },
  { name: 'Vibration Fatigue', count: 18, color: '#8b5cf6' },
  { name: 'Seal Degradation', count: 14, color: '#3b82f6' },
  { name: 'Electrical Fault', count: 8, color: '#22c55e' },
  { name: 'Other', count: 4, color: '#6b7280' },
];

const RADAR_DATA = [
  { subject: 'Vibration', A: 85, B: 65, fullMark: 100 },
  { subject: 'Thermal', A: 72, B: 58, fullMark: 100 },
  { subject: 'Electrical', A: 90, B: 78, fullMark: 100 },
  { subject: 'Mechanical', A: 68, B: 55, fullMark: 100 },
  { subject: 'Operational', A: 88, B: 72, fullMark: 100 },
  { subject: 'Environmental', A: 94, B: 88, fullMark: 100 },
];

// Simulate AI inference log
function generateInferenceLogs(count: number) {
  const assets = ['CMP-A3-001', 'PMP-B2-015', 'MTR-C1-008', 'TRB-B1-005', 'GEN-A1-003'];
  const events = [
    'Anomaly detected in vibration spectrum',
    'Temperature trend deviation flagged',
    'Bearing frequency pattern identified',
    'Health score updated from sensor fusion',
    'Failure prediction model re-evaluated',
    'RUL calculation completed',
    'New root cause hypothesis generated',
    'Maintenance recommendation issued',
  ];
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    timestamp: new Date(Date.now() - i * 18000).toLocaleTimeString(),
    asset: assets[Math.floor(Math.random() * assets.length)],
    event: events[Math.floor(Math.random() * events.length)],
    confidence: Math.floor(Math.random() * 20) + 80,
    severity: (['normal', 'warning', 'critical'] as const)[Math.floor(Math.random() * 3)],
  }));
}

export default function AIInsights() {
  const navigate = useNavigate();
  const { assets, fleetInsights, systemMetrics, lastUpdated } = useSimulation();
  const [inferenceLogs, setInferenceLogs] = useState(generateInferenceLogs(10));
  const [modelPulse, setModelPulse] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setInferenceLogs(prev => {
        const newLog = generateInferenceLogs(1)[0];
        newLog.id = Date.now();
        return [newLog, ...prev.slice(0, 14)];
      });
      setModelPulse(n => n + 1);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const sortedByRisk = [...assets].sort((a, b) => b.aiPrediction.failureProbability - a.aiPrediction.failureProbability);
  const totalCostSaved = assets.reduce((s, a) => s + a.aiPrediction.recommendations.reduce((r, rec) => r + rec.estimatedCost * 3, 0), 0);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground">AI Insights Center</h1>
            <span className="flex items-center gap-1.5 px-2.5 py-1 bg-primary/10 border border-primary/30 rounded-full text-xs font-medium text-primary">
              <Cpu className="w-3 h-3" />
              Model Active
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Ensemble ML models running real-time analysis across {assets.length} industrial assets
          </p>
        </div>
        <Badge variant="outline" className="text-xs self-start sm:self-auto px-3 py-1.5">
          <RefreshCw className="w-3 h-3 mr-1.5 animate-spin" style={{ animationDuration: '3s' }} />
          Updated {new Date(lastUpdated).toLocaleTimeString()}
        </Badge>
      </div>

      {/* AI Summary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { label: 'Model Accuracy', value: `${systemMetrics.predictionsAccuracy}%`, icon: <Target className="w-5 h-5 text-primary" />, color: 'text-primary', bg: 'bg-primary/10' },
          { label: 'Failures Predicted', value: assets.filter(a => a.aiPrediction.failureProbability > 60).length, icon: <AlertTriangle className="w-5 h-5 text-warning" />, color: 'text-warning', bg: 'bg-warning/10' },
          { label: 'Critical Risk Assets', value: assets.filter(a => a.severity === 'critical').length, icon: <Shield className="w-5 h-5 text-critical" />, color: 'text-critical', bg: 'bg-critical/10' },
          { label: 'Anomalies Detected', value: assets.flatMap(a => a.activeAlerts).length, icon: <Activity className="w-5 h-5 text-success" />, color: 'text-success', bg: 'bg-success/10' },
          { label: 'Cost Savings (Est.)', value: `$${(totalCostSaved / 1000).toFixed(0)}K`, icon: <Zap className="w-5 h-5 text-primary" />, color: 'text-primary', bg: 'bg-primary/10' },
        ].map((kpi, i) => (
          <div key={i} className="card-elevated p-4 flex flex-col gap-2">
            <div className={cn("p-2 rounded-lg w-fit", kpi.bg)}>{kpi.icon}</div>
            <div>
              <p className={cn("text-2xl font-bold", kpi.color)}>{kpi.value}</p>
              <p className="text-xs text-muted-foreground">{kpi.label}</p>
            </div>
          </div>
        ))}
      </div>

      <Tabs defaultValue="predictions">
        <TabsList>
          <TabsTrigger value="predictions">Failure Predictions</TabsTrigger>
          <TabsTrigger value="patterns">Pattern Analysis</TabsTrigger>
          <TabsTrigger value="models">Model Performance</TabsTrigger>
          <TabsTrigger value="inference">Live Inference</TabsTrigger>
        </TabsList>

        {/* ── Failure Predictions ────────────────────────────── */}
        <TabsContent value="predictions" className="space-y-5 mt-5">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
            {/* Risk Ranking */}
            <div className="xl:col-span-2 card-elevated p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-foreground">Asset Failure Risk Ranking</h3>
                <Badge variant="outline" className="text-xs">AI Ranked</Badge>
              </div>
              <div className="space-y-3">
                {sortedByRisk.slice(0, 8).map((asset, rank) => (
                  <div
                    key={asset.id}
                    className="flex items-center gap-4 p-3 rounded-lg border border-border hover:bg-muted/30 cursor-pointer transition-colors"
                    onClick={() => navigate(`/assets/${asset.id}`)}
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0",
                      rank === 0 ? "bg-critical text-white" :
                      rank === 1 ? "bg-warning text-white" :
                      rank === 2 ? "bg-warning/60 text-white" : "bg-muted text-foreground"
                    )}>{rank + 1}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-medium text-foreground">{asset.name}</span>
                        <SeverityBadge severity={asset.severity} size="sm" />
                      </div>
                      <div className="flex items-center gap-4 mt-1.5">
                        <div className="flex-1">
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-muted-foreground">Failure Risk</span>
                            <span className={cn("font-medium", asset.aiPrediction.failureProbability > 70 ? "text-critical" : asset.aiPrediction.failureProbability > 40 ? "text-warning" : "text-success")}>
                              {asset.aiPrediction.failureProbability}%
                            </span>
                          </div>
                          <Progress
                            value={asset.aiPrediction.failureProbability}
                            className={cn("h-1.5",
                              asset.aiPrediction.failureProbability > 70 ? "[&>div]:bg-critical" :
                              asset.aiPrediction.failureProbability > 40 ? "[&>div]:bg-warning" : "[&>div]:bg-success"
                            )}
                          />
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-xs text-muted-foreground">RUL</p>
                          <p className="text-xs font-bold text-foreground">
                            {asset.rul < 24 ? `${asset.rul}h` : `${Math.floor(asset.rul / 24)}d`}
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {asset.aiPrediction.failureMode} · {asset.aiPrediction.confidence}% conf
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  </div>
                ))}
              </div>
            </div>

            {/* Failure Mode Distribution */}
            <div className="card-elevated p-5">
              <h3 className="text-base font-semibold text-foreground mb-4">Failure Mode Distribution</h3>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={FAILURE_MODE_DATA}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      dataKey="count"
                      paddingAngle={3}
                    >
                      {FAILURE_MODE_DATA.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 mt-2">
                {FAILURE_MODE_DATA.map(d => (
                  <div key={d.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                      <span className="text-muted-foreground">{d.name}</span>
                    </div>
                    <span className="font-medium text-foreground">{d.count}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Fleet Insights Grid */}
          <div>
            <h3 className="text-base font-semibold text-foreground mb-3">Fleet Intelligence Alerts</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {fleetInsights.map(insight => (
                <div
                  key={insight.id}
                  className={cn(
                    "card-elevated p-5 border-l-4",
                    insight.severity === 'critical' ? "border-l-critical" :
                    insight.severity === 'warning' ? "border-l-warning" : "border-l-primary"
                  )}
                >
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className={cn("w-4 h-4", insight.severity === 'critical' ? "text-critical" : insight.severity === 'warning' ? "text-warning" : "text-primary")} />
                      <span className="text-sm font-semibold text-foreground">{insight.title}</span>
                    </div>
                    <SeverityBadge severity={insight.severity} size="sm" />
                  </div>
                  <p className="text-xs text-muted-foreground mb-3">{insight.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">{insight.confidence}% confidence</span>
                      {insight.potentialSavings && (
                        <Badge variant="outline" className="text-[10px] text-success border-success/30">
                          Save ${insight.potentialSavings.toLocaleString()}
                        </Badge>
                      )}
                    </div>
                    <Button size="sm" variant="ghost" className="text-xs h-7">
                      View <ChevronRight className="w-3 h-3 ml-1" />
                    </Button>
                  </div>
                  <p className="text-xs text-primary mt-2 font-medium">→ {insight.action}</p>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* ── Pattern Analysis ──────────────────────────────── */}
        <TabsContent value="patterns" className="space-y-5 mt-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Failure Prediction Accuracy Over Time */}
            <div className="card-elevated p-5">
              <h3 className="text-base font-semibold text-foreground mb-4">Failure Prediction Accuracy (12 Months)</h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={PREDICTION_HISTORY}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" fontSize={11} stroke="hsl(var(--muted-foreground))" />
                    <YAxis fontSize={11} stroke="hsl(var(--muted-foreground))" />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 12 }} />
                    <Legend />
                    <Line type="monotone" dataKey="predicted" stroke="#3b82f6" strokeWidth={2} dot={false} name="Predicted" />
                    <Line type="monotone" dataKey="actual" stroke="#ef4444" strokeWidth={2} dot={false} name="Actual" />
                    <Line type="monotone" dataKey="prevented" stroke="#22c55e" strokeWidth={2} dot={false} name="Prevented" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Sensor Health Radar */}
            <div className="card-elevated p-5">
              <h3 className="text-base font-semibold text-foreground mb-4">Multi-Dimensional Health Radar</h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={RADAR_DATA}>
                    <PolarGrid stroke="hsl(var(--border))" />
                    <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                    <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 9 }} />
                    <Radar name="Current" dataKey="A" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} strokeWidth={2} />
                    <Radar name="30-Day Avg" dataKey="B" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.1} strokeWidth={2} strokeDasharray="4 2" />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Degradation Heatmap */}
            <div className="card-elevated p-5 lg:col-span-2">
              <h3 className="text-base font-semibold text-foreground mb-4">Asset Degradation Rate Analysis</h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={assets.map(a => ({
                    name: a.name.split(' ').slice(0, 2).join(' '),
                    health: a.healthScore,
                    risk: a.aiPrediction.failureProbability,
                    anomaly: a.aiPrediction.anomalyScore,
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" fontSize={10} stroke="hsl(var(--muted-foreground))" angle={-15} textAnchor="end" height={50} />
                    <YAxis fontSize={11} stroke="hsl(var(--muted-foreground))" domain={[0, 100]} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 12 }} />
                    <Legend />
                    <Bar dataKey="health" fill="#22c55e" name="Health Score" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="risk" fill="#ef4444" name="Failure Risk %" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="anomaly" fill="#f59e0b" name="Anomaly Score" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* ── Model Performance ─────────────────────────────── */}
        <TabsContent value="models" className="space-y-5 mt-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Model Metrics */}
            <div className="card-elevated p-5">
              <div className="flex items-center gap-2 mb-4">
                <Cpu className="w-5 h-5 text-primary" />
                <h3 className="text-base font-semibold text-foreground">Ensemble Model Performance</h3>
              </div>
              <div className="space-y-4">
                {MODEL_METRICS.map(m => (
                  <div key={m.metric}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-foreground font-medium">{m.metric}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground text-xs">Target: {m.target}%</span>
                        <span className={cn("font-bold", m.value >= m.target ? "text-success" : "text-warning")}>{m.value}%</span>
                      </div>
                    </div>
                    <Progress value={m.value} className={cn("h-2", m.value >= m.target ? "[&>div]:bg-success" : "[&>div]:bg-warning")} />
                  </div>
                ))}
              </div>
            </div>

            {/* Model Architecture */}
            <div className="card-elevated p-5">
              <div className="flex items-center gap-2 mb-4">
                <GitBranch className="w-5 h-5 text-primary" />
                <h3 className="text-base font-semibold text-foreground">AI Model Architecture</h3>
              </div>
              <div className="space-y-3">
                {[
                  { name: 'Anomaly Detection', type: 'LSTM Autoencoder', status: 'active', accuracy: '97.2%' },
                  { name: 'Failure Prediction', type: 'Gradient Boosting XGBoost', status: 'active', accuracy: '95.8%' },
                  { name: 'RUL Estimation', type: 'Deep Neural Network', status: 'active', accuracy: '93.4%' },
                  { name: 'Root Cause Analysis', type: 'Bayesian Network', status: 'active', accuracy: '89.1%' },
                  { name: 'Maintenance Optimizer', type: 'Reinforcement Learning', status: 'training', accuracy: '—' },
                ].map(model => (
                  <div key={model.name} className="flex items-center gap-3 p-3 rounded-lg bg-muted/40 border border-border">
                    <div className={cn("w-2 h-2 rounded-full flex-shrink-0", model.status === 'active' ? "bg-success" : "bg-warning animate-pulse")} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">{model.name}</p>
                      <p className="text-xs text-muted-foreground">{model.type}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-success">{model.accuracy}</p>
                      <Badge variant="outline" className="text-[10px] capitalize">{model.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Confusion Matrix-like visualization */}
            <div className="card-elevated p-5 lg:col-span-2">
              <h3 className="text-base font-semibold text-foreground mb-4">Monthly Prediction vs. Actual Failures</h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={PREDICTION_HISTORY}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" fontSize={11} stroke="hsl(var(--muted-foreground))" />
                    <YAxis fontSize={11} stroke="hsl(var(--muted-foreground))" />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 12 }} />
                    <Legend />
                    <Bar dataKey="predicted" fill="#3b82f6" name="AI Predicted" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="actual" fill="#ef4444" name="Actual Failures" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="prevented" fill="#22c55e" name="Failures Prevented" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* ── Live Inference Log ────────────────────────────── */}
        <TabsContent value="inference" className="mt-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 card-elevated overflow-hidden">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-primary" />
                  <h3 className="text-base font-semibold text-foreground">Live AI Inference Log</h3>
                </div>
                <div className="flex items-center gap-2">
                  <LiveDot color="#3b82f6" />
                  <span className="text-xs text-muted-foreground">Processing</span>
                </div>
              </div>
              <div className="overflow-hidden">
                <div className="max-h-[480px] overflow-y-auto">
                  {inferenceLogs.map((log, i) => (
                    <div
                      key={log.id}
                      className={cn(
                        "flex items-start gap-3 px-4 py-3 border-b border-border/50 last:border-0 transition-colors",
                        i === 0 ? "bg-primary/5" : "hover:bg-muted/30"
                      )}
                    >
                      <div className="flex-shrink-0 mt-0.5">
                        {log.severity === 'critical' ? (
                          <AlertTriangle className="w-4 h-4 text-critical" />
                        ) : log.severity === 'warning' ? (
                          <AlertTriangle className="w-4 h-4 text-warning" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-success" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-medium text-primary">{log.asset}</span>
                          <SeverityBadge severity={log.severity} size="sm" />
                          <span className="text-[10px] text-muted-foreground ml-auto">{log.timestamp}</span>
                        </div>
                        <p className="text-xs text-foreground mt-0.5">{log.event}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">Confidence: {log.confidence}%</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Inference Stats */}
            <div className="space-y-4">
              <div className="card-elevated p-5">
                <h3 className="text-base font-semibold text-foreground mb-4">Inference Statistics</h3>
                <div className="space-y-4">
                  {[
                    { label: 'Inferences/min', value: '48', trend: '+12%', positive: true },
                    { label: 'Avg Latency', value: '23ms', trend: '-8%', positive: true },
                    { label: 'Alerts Generated', value: assets.flatMap(a => a.activeAlerts).length, trend: '+3', positive: false },
                    { label: 'Models Running', value: '5', trend: 'stable', positive: true },
                    { label: 'GPU Utilization', value: '67%', trend: '+4%', positive: null },
                  ].map(stat => (
                    <div key={stat.label} className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">{stat.label}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-foreground">{stat.value}</span>
                        <span className={cn("text-xs", stat.positive === true ? "text-success" : stat.positive === false ? "text-critical" : "text-muted-foreground")}>{stat.trend}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card-elevated p-5">
                <h3 className="text-base font-semibold text-foreground mb-3">Feature Importance</h3>
                <div className="space-y-2.5">
                  {[
                    { name: 'Vibration FFT', importance: 34 },
                    { name: 'Temperature Trend', importance: 28 },
                    { name: 'Current Draw', importance: 19 },
                    { name: 'Operating Hours', importance: 12 },
                    { name: 'Pressure Delta', importance: 7 },
                  ].map(f => (
                    <div key={f.name}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-muted-foreground">{f.name}</span>
                        <span className="font-medium text-foreground">{f.importance}%</span>
                      </div>
                      <Progress value={f.importance} className="h-1.5 [&>div]:bg-primary" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
