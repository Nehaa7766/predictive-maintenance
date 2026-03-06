import { useState } from "react";
import {
  Download, TrendingUp, DollarSign, AlertTriangle, BarChart3,
  Calendar, FileText, Shield, Cpu, RefreshCw, ChevronDown
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { KPICard } from "@/components/dashboard/KPICard";
import { useSimulation } from "@/hooks/useSimulation";
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  PieChart, Pie, Cell, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

// Energy monitoring data (static, representative)
const ENERGY_DATA = Array.from({ length: 12 }, (_, i) => ({
  month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i],
  consumption: Math.floor(Math.random() * 4000) + 18000,  // kWh
  baseline: 22000,
  cost: Math.floor(Math.random() * 3000) + 14000,
  efficiency: Math.floor(Math.random() * 10) + 80,  // %
}));

const PLANT_ENERGY = [
  { plant: 'Plant A', daily: 8240, efficiency: 83, peak: '14:00–16:00', co2: 3.8 },
  { plant: 'Plant B', daily: 6180, efficiency: 87, peak: '09:00–11:00', co2: 2.9 },
  { plant: 'Plant C', daily: 5420, efficiency: 91, peak: '13:00–15:00', co2: 2.5 },
  { plant: 'Plant D', daily: 7360, efficiency: 79, peak: '10:00–12:00', co2: 3.4 },
];

// Static chart data (representative of last 12 months)
const MONTHLY_DATA = Array.from({ length: 12 }, (_, i) => ({
  month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i],
  alerts: Math.floor(Math.random() * 30) + 20,
  critical: Math.floor(Math.random() * 8) + 2,
  resolved: Math.floor(Math.random() * 25) + 15,
  downtime: Math.floor(Math.random() * 20) + 5,
  savings: Math.floor(Math.random() * 40000) + 20000,
  mtbf: Math.floor(Math.random() * 400) + 600,
}));

const OEE_DATA = Array.from({ length: 7 }, (_, i) => {
  const base = 78 + Math.random() * 12;
  return {
    day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
    availability: Math.min(99, base + Math.random() * 5),
    performance: Math.min(99, base - 2 + Math.random() * 5),
    quality: Math.min(99, 95 + Math.random() * 4),
    oee: Math.min(99, base - 5 + Math.random() * 5),
  };
});

const FAULT_DATA = [
  { fault: 'Bearing Wear', count: 34, cost: 42000, avgTime: 6.2 },
  { fault: 'Thermal Failure', count: 22, cost: 28000, avgTime: 4.1 },
  { fault: 'Vibration Fatigue', count: 18, cost: 21000, avgTime: 3.8 },
  { fault: 'Seal Degradation', count: 15, cost: 12000, avgTime: 2.5 },
  { fault: 'Electrical Fault', count: 11, cost: 18000, avgTime: 5.2 },
  { fault: 'Pressure Anomaly', count: 8, cost: 9000, avgTime: 1.8 },
];

const COST_DATA = Array.from({ length: 6 }, (_, i) => ({
  month: ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'][i],
  preventive: Math.floor(Math.random() * 15000) + 10000,
  corrective: Math.floor(Math.random() * 25000) + 15000,
  predictive: Math.floor(Math.random() * 8000) + 5000,
  savings: Math.floor(Math.random() * 50000) + 30000,
}));

const PLANT_HEALTH = [
  { plant: 'Plant A', health: 74, assets: 4, critical: 2, oee: 81 },
  { plant: 'Plant B', health: 68, assets: 3, critical: 1, oee: 76 },
  { plant: 'Plant C', health: 82, assets: 3, critical: 0, oee: 87 },
  { plant: 'Plant D', health: 71, assets: 3, critical: 1, oee: 79 },
];

const PREDICTION_ACCURACY = [
  { type: 'Bearing Failure', predicted: 28, actual: 26, accuracy: 92.9 },
  { type: 'Thermal Anomaly', predicted: 19, actual: 21, accuracy: 90.5 },
  { type: 'Vibration Fault', predicted: 15, actual: 14, accuracy: 93.3 },
  { type: 'Seal Failure', predicted: 12, actual: 13, accuracy: 92.3 },
  { type: 'Electrical', predicted: 8, actual: 7, accuracy: 87.5 },
];

export default function Reports() {
  const { assets, systemMetrics } = useSimulation();
  const [dateRange, setDateRange] = useState('last-month');

  const totalSavings = MONTHLY_DATA.reduce((s, d) => s + d.savings, 0);
  const totalDowntime = MONTHLY_DATA.reduce((s, d) => s + d.downtime, 0);
  const totalAlerts = MONTHLY_DATA.reduce((s, d) => s + d.alerts, 0);
  const avgMTBF = Math.round(MONTHLY_DATA.reduce((s, d) => s + d.mtbf, 0) / MONTHLY_DATA.length);

  const handleExport = (type: string) => {
    toast.success(`Exporting ${type} report...`, { description: "Your report will be ready in a few seconds." });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Analytics & Reports</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Comprehensive performance analytics and maintenance intelligence
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-40">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="last-week">Last 7 Days</SelectItem>
              <SelectItem value="last-month">Last 30 Days</SelectItem>
              <SelectItem value="last-quarter">Last Quarter</SelectItem>
              <SelectItem value="last-year">Last Year</SelectItem>
            </SelectContent>
          </Select>
          <Button size="sm" onClick={() => handleExport('PDF')}>
            <Download className="w-4 h-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Executive KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Cost Savings YTD" value={`$${(totalSavings / 1000).toFixed(0)}K`} subtitle="vs. reactive maintenance" icon={DollarSign} variant="success" trend={{ value: 23.4, isPositive: true }} />
        <KPICard title="Downtime Prevented" value={`${totalDowntime}h`} subtitle="Total hours saved this year" icon={TrendingUp} variant="success" trend={{ value: 18.2, isPositive: true }} />
        <KPICard title="Total Alerts (YTD)" value={totalAlerts} subtitle={`${assets.flatMap(a => a.activeAlerts).length} currently active`} icon={AlertTriangle} variant="warning" />
        <KPICard title="Avg MTBF" value={`${avgMTBF}h`} subtitle="Fleet average" icon={BarChart3} variant="success" trend={{ value: 8.1, isPositive: true }} />
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="oee">OEE Analysis</TabsTrigger>
          <TabsTrigger value="costs">Cost Analysis</TabsTrigger>
          <TabsTrigger value="faults">Fault Analysis</TabsTrigger>
          <TabsTrigger value="energy">Energy</TabsTrigger>
          <TabsTrigger value="predictions">AI Accuracy</TabsTrigger>
        </TabsList>

        {/* ── Overview Tab ─────────────────────────────── */}
        <TabsContent value="overview" className="mt-5 space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Monthly Alerts Trend */}
            <div className="card-elevated p-5">
              <h3 className="text-base font-semibold text-foreground mb-4">Monthly Alert Trend (12 Months)</h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={MONTHLY_DATA}>
                    <defs>
                      <linearGradient id="alertGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" fontSize={11} stroke="hsl(var(--muted-foreground))" />
                    <YAxis fontSize={11} stroke="hsl(var(--muted-foreground))" />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 12 }} />
                    <Legend />
                    <Area type="monotone" dataKey="alerts" stroke="#ef4444" fill="url(#alertGrad)" strokeWidth={2} name="Total Alerts" />
                    <Line type="monotone" dataKey="resolved" stroke="#22c55e" strokeWidth={2} dot={false} name="Resolved" />
                    <Line type="monotone" dataKey="critical" stroke="#f59e0b" strokeWidth={2} dot={false} name="Critical" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Plant Health Comparison */}
            <div className="card-elevated p-5">
              <h3 className="text-base font-semibold text-foreground mb-4">Plant Health Comparison</h3>
              <div className="space-y-4">
                {PLANT_HEALTH.map(plant => (
                  <div key={plant.plant}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-foreground">{plant.plant}</span>
                        <span className="text-xs text-muted-foreground">{plant.assets} assets</span>
                        {plant.critical > 0 && (
                          <Badge className="text-[10px] bg-critical/10 text-critical border-critical/30" variant="outline">
                            {plant.critical} critical
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-muted-foreground">OEE: {plant.oee}%</span>
                        <span className={cn("text-sm font-bold", plant.health > 80 ? "text-success" : plant.health > 65 ? "text-warning" : "text-critical")}>{plant.health}</span>
                      </div>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className={cn("h-full rounded-full transition-all", plant.health > 80 ? "bg-success" : plant.health > 65 ? "bg-warning" : "bg-critical")}
                        style={{ width: `${plant.health}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Monthly Savings */}
            <div className="card-elevated p-5 lg:col-span-2">
              <h3 className="text-base font-semibold text-foreground mb-4">Monthly Cost Savings vs. Reactive Maintenance</h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={MONTHLY_DATA}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" fontSize={11} stroke="hsl(var(--muted-foreground))" />
                    <YAxis fontSize={11} stroke="hsl(var(--muted-foreground))" tickFormatter={v => `$${(v / 1000).toFixed(0)}K`} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 12 }} formatter={(v: number) => [`$${v.toLocaleString()}`, '']} />
                    <Bar dataKey="savings" fill="#22c55e" name="Savings" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Performance Table */}
          <div className="card-elevated overflow-hidden">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="text-base font-semibold text-foreground">Asset Performance Summary</h3>
              <Button variant="ghost" size="sm" onClick={() => handleExport('CSV')}>
                <Download className="w-4 h-4 mr-2" />CSV
              </Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    {['Asset', 'Health', 'OEE', 'MTBF', 'Total Alerts', 'Maintenance Cost', 'Status'].map(h => (
                      <th key={h} className="px-4 py-3 text-xs font-semibold text-muted-foreground text-left whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {assets.map(asset => (
                    <tr key={asset.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-foreground">{asset.name}</p>
                        <p className="text-xs text-muted-foreground">{asset.id}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn("text-sm font-bold", asset.healthScore > 75 ? "text-success" : asset.healthScore > 50 ? "text-warning" : "text-critical")}>
                          {asset.healthScore}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-foreground">{asset.oee}%</td>
                      <td className="px-4 py-3 text-sm text-foreground">{Math.floor(Math.random() * 400 + 400)}h</td>
                      <td className="px-4 py-3 text-sm text-foreground">{asset.activeAlerts.length}</td>
                      <td className="px-4 py-3 text-sm text-foreground">${asset.totalMaintenanceCost.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={cn("text-[10px]",
                          asset.severity === 'critical' ? "text-critical border-critical/30" :
                          asset.severity === 'warning' ? "text-warning border-warning/30" : "text-success border-success/30"
                        )}>
                          {asset.severity}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* ── OEE Tab ─────────────────────────────────── */}
        <TabsContent value="oee" className="mt-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Availability', value: `${(OEE_DATA.reduce((s, d) => s + d.availability, 0) / 7).toFixed(1)}%`, color: 'text-primary', desc: 'Planned production time asset is available' },
              { label: 'Performance', value: `${(OEE_DATA.reduce((s, d) => s + d.performance, 0) / 7).toFixed(1)}%`, color: 'text-warning', desc: 'Speed at which asset runs vs. ideal' },
              { label: 'Quality', value: `${(OEE_DATA.reduce((s, d) => s + d.quality, 0) / 7).toFixed(1)}%`, color: 'text-success', desc: 'Good units produced vs. total started' },
            ].map(kpi => (
              <div key={kpi.label} className="card-elevated p-5">
                <p className="text-xs text-muted-foreground">{kpi.label}</p>
                <p className={cn("text-4xl font-bold mt-1", kpi.color)}>{kpi.value}</p>
                <p className="text-xs text-muted-foreground mt-2">{kpi.desc}</p>
              </div>
            ))}
          </div>
          <div className="card-elevated p-5">
            <h3 className="text-base font-semibold text-foreground mb-4">Weekly OEE Breakdown</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={OEE_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="day" fontSize={11} stroke="hsl(var(--muted-foreground))" />
                  <YAxis domain={[60, 100]} fontSize={11} stroke="hsl(var(--muted-foreground))" unit="%" />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 12 }} formatter={(v: number) => [`${v.toFixed(1)}%`, '']} />
                  <Legend />
                  <Bar dataKey="availability" fill="#3b82f6" name="Availability" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="performance" fill="#f59e0b" name="Performance" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="quality" fill="#22c55e" name="Quality" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="oee" fill="#8b5cf6" name="OEE" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </TabsContent>

        {/* ── Cost Analysis Tab ─────────────────────────── */}
        <TabsContent value="costs" className="mt-5 space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="card-elevated p-5">
              <h3 className="text-base font-semibold text-foreground mb-4">Maintenance Cost Breakdown (6 Months)</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={COST_DATA}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" fontSize={11} stroke="hsl(var(--muted-foreground))" />
                    <YAxis fontSize={11} stroke="hsl(var(--muted-foreground))" tickFormatter={v => `$${(v / 1000).toFixed(0)}K`} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 12 }} formatter={(v: number) => [`$${v.toLocaleString()}`, '']} />
                    <Legend />
                    <Bar dataKey="preventive" stackId="a" fill="#3b82f6" name="Preventive" />
                    <Bar dataKey="predictive" stackId="a" fill="#8b5cf6" name="Predictive (AI)" />
                    <Bar dataKey="corrective" stackId="a" fill="#ef4444" name="Corrective" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="card-elevated p-5">
              <h3 className="text-base font-semibold text-foreground mb-4">Savings vs. Investment</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={COST_DATA}>
                    <defs>
                      <linearGradient id="savGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" fontSize={11} stroke="hsl(var(--muted-foreground))" />
                    <YAxis fontSize={11} stroke="hsl(var(--muted-foreground))" tickFormatter={v => `$${(v / 1000).toFixed(0)}K`} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 12 }} formatter={(v: number) => [`$${v.toLocaleString()}`, '']} />
                    <Area type="monotone" dataKey="savings" stroke="#22c55e" fill="url(#savGrad)" strokeWidth={2} name="Total Savings" />
                    <Line type="monotone" dataKey="corrective" stroke="#ef4444" strokeWidth={2} dot={false} name="Corrective Cost" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* ── Fault Analysis Tab ────────────────────────── */}
        <TabsContent value="faults" className="mt-5">
          <div className="card-elevated overflow-hidden">
            <div className="p-5 border-b border-border">
              <h3 className="text-base font-semibold text-foreground">Top Failure Modes by Frequency & Cost</h3>
            </div>
            <div className="p-5">
              <div className="h-64 mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={FAULT_DATA} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis type="number" fontSize={11} stroke="hsl(var(--muted-foreground))" />
                    <YAxis dataKey="fault" type="category" fontSize={11} stroke="hsl(var(--muted-foreground))" width={120} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 12 }} />
                    <Bar dataKey="count" fill="#ef4444" name="Occurrences" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      {['Failure Mode', 'Occurrences', 'Total Cost', 'Avg Repair Time', 'Trend'].map(h => (
                        <th key={h} className="px-4 py-3 text-xs font-semibold text-muted-foreground text-left whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {FAULT_DATA.map((fault, i) => (
                      <tr key={fault.fault} className="hover:bg-muted/30">
                        <td className="px-4 py-3 text-sm font-medium text-foreground">{fault.fault}</td>
                        <td className="px-4 py-3 text-sm text-foreground">{fault.count}</td>
                        <td className="px-4 py-3 text-sm text-foreground">${fault.cost.toLocaleString()}</td>
                        <td className="px-4 py-3 text-sm text-foreground">{fault.avgTime}h</td>
                        <td className="px-4 py-3">
                          <span className={cn("text-xs font-medium", i % 2 === 0 ? "text-critical" : "text-success")}>
                            {i % 2 === 0 ? '↑ Increasing' : '↓ Decreasing'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* ── Energy Tab ────────────────────────────────── */}
        <TabsContent value="energy" className="mt-5 space-y-5">
          {/* Energy KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total Consumption (YTD)',  value: `${(ENERGY_DATA.reduce((s,d)=>s+d.consumption,0)/1000).toFixed(0)} MWh`, color: 'text-primary' },
              { label: 'Energy Cost (YTD)',        value: `$${(ENERGY_DATA.reduce((s,d)=>s+d.cost,0)/1000).toFixed(0)}K`,         color: 'text-warning' },
              { label: 'Avg. Efficiency',          value: `${Math.round(ENERGY_DATA.reduce((s,d)=>s+d.efficiency,0)/12)}%`,       color: 'text-success' },
              { label: 'CO₂ Footprint (MTD)',      value: '12.6 t',   color: 'text-muted-foreground' },
            ].map(k => (
              <div key={k.label} className="card-elevated p-5">
                <p className="text-xs text-muted-foreground">{k.label}</p>
                <p className={cn("text-2xl font-bold mt-1", k.color)}>{k.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Monthly Consumption */}
            <div className="card-elevated p-5">
              <h3 className="text-base font-semibold text-foreground mb-4">Monthly Energy Consumption vs. Baseline (kWh)</h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={ENERGY_DATA}>
                    <defs>
                      <linearGradient id="energyGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" fontSize={11} stroke="hsl(var(--muted-foreground))" />
                    <YAxis fontSize={11} stroke="hsl(var(--muted-foreground))" tickFormatter={v => `${(v/1000).toFixed(0)}K`} />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 12 }}
                      formatter={(v: number) => [`${v.toLocaleString()} kWh`, '']}
                    />
                    <Area type="monotone" dataKey="consumption" stroke="#3b82f6" fill="url(#energyGrad)" strokeWidth={2} name="Actual" />
                    <Line type="monotone" dataKey="baseline" stroke="#f59e0b" strokeDasharray="5 3" strokeWidth={1.5} dot={false} name="Baseline" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Energy Efficiency */}
            <div className="card-elevated p-5">
              <h3 className="text-base font-semibold text-foreground mb-4">Energy Efficiency by Month (%)</h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ENERGY_DATA}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" fontSize={11} stroke="hsl(var(--muted-foreground))" />
                    <YAxis domain={[70, 100]} fontSize={11} stroke="hsl(var(--muted-foreground))" unit="%" />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8, fontSize: 12 }}
                      formatter={(v: number) => [`${v}%`, 'Efficiency']}
                    />
                    <Bar dataKey="efficiency" fill="#22c55e" name="Efficiency %" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Plant Energy Breakdown */}
          <div className="card-elevated overflow-hidden">
            <div className="p-4 border-b border-border">
              <h3 className="text-base font-semibold text-foreground">Plant Energy Breakdown</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    {['Plant', 'Daily Consumption', 'Efficiency', 'Peak Hours', 'CO₂ (t/day)', 'Trend'].map(h => (
                      <th key={h} className="px-4 py-3 text-xs font-semibold text-muted-foreground text-left whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {PLANT_ENERGY.map((p, i) => (
                    <tr key={p.plant} className="hover:bg-muted/30">
                      <td className="px-4 py-3 text-sm font-medium text-foreground">{p.plant}</td>
                      <td className="px-4 py-3 text-sm text-foreground">{p.daily.toLocaleString()} kWh</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                            <div className={cn("h-full rounded-full", p.efficiency > 88 ? "bg-success" : p.efficiency > 80 ? "bg-warning" : "bg-critical")} style={{ width: `${p.efficiency}%` }} />
                          </div>
                          <span className={cn("text-sm font-medium", p.efficiency > 88 ? "text-success" : p.efficiency > 80 ? "text-warning" : "text-critical")}>{p.efficiency}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{p.peak}</td>
                      <td className="px-4 py-3 text-sm text-foreground">{p.co2}</td>
                      <td className="px-4 py-3">
                        <span className={cn("text-xs font-medium", i % 2 === 0 ? "text-success" : "text-critical")}>
                          {i % 2 === 0 ? '↓ Improving' : '↑ Increasing'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* ── AI Accuracy Tab ───────────────────────────── */}
        <TabsContent value="predictions" className="mt-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Overall Accuracy', value: `${systemMetrics.predictionsAccuracy}%`, color: 'text-success' },
              { label: 'False Positives', value: '3.8%', color: 'text-warning' },
              { label: 'Failures Prevented', value: '47', color: 'text-primary' },
            ].map(k => (
              <div key={k.label} className="card-elevated p-5 text-center">
                <p className={cn("text-4xl font-bold", k.color)}>{k.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{k.label}</p>
              </div>
            ))}
          </div>
          <div className="card-elevated overflow-hidden">
            <div className="p-4 border-b border-border">
              <h3 className="text-base font-semibold text-foreground">Prediction Accuracy by Failure Type</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    {['Failure Type', 'AI Predicted', 'Actual Occurred', 'Accuracy', 'Performance'].map(h => (
                      <th key={h} className="px-4 py-3 text-xs font-semibold text-muted-foreground text-left whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {PREDICTION_ACCURACY.map(row => (
                    <tr key={row.type} className="hover:bg-muted/30">
                      <td className="px-4 py-3 text-sm font-medium text-foreground">{row.type}</td>
                      <td className="px-4 py-3 text-sm text-foreground">{row.predicted}</td>
                      <td className="px-4 py-3 text-sm text-foreground">{row.actual}</td>
                      <td className="px-4 py-3">
                        <span className={cn("text-sm font-bold", row.accuracy > 90 ? "text-success" : row.accuracy > 80 ? "text-warning" : "text-critical")}>
                          {row.accuracy}%
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="w-32 h-1.5 bg-muted rounded-full">
                          <div
                            className={cn("h-full rounded-full", row.accuracy > 90 ? "bg-success" : row.accuracy > 80 ? "bg-warning" : "bg-critical")}
                            style={{ width: `${row.accuracy}%` }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
