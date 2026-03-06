import { useState } from "react";
import {
  User, Bell, Shield, Database, Cpu, Network, Sliders,
  CheckCircle2, AlertTriangle, RefreshCw, Download, Trash2,
  Key, Mail, MessageSquare, Smartphone, Clock, Server,
  ToggleLeft, ToggleRight, BrainCircuit, Activity, Zap,
  Cloud, Link, Eye, EyeOff, Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

function SettingRow({
  icon: Icon, title, description, children, danger = false,
}: {
  icon?: React.ElementType; title: string; description: string;
  children: React.ReactNode; danger?: boolean;
}) {
  return (
    <div className={cn(
      "flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border",
      danger ? "bg-critical/5 border-critical/20" : "bg-muted/40 border-border"
    )}>
      <div className="flex items-start gap-3">
        {Icon && (
          <div className={cn("p-2 rounded-lg flex-shrink-0 mt-0.5", danger ? "bg-critical/10" : "bg-muted")}>
            <Icon className={cn("w-4 h-4", danger ? "text-critical" : "text-muted-foreground")} />
          </div>
        )}
        <div>
          <p className={cn("text-sm font-medium", danger ? "text-critical" : "text-foreground")}>{title}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
        </div>
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  );
}

function IntegrationCard({
  name, status, icon: Icon, description, color,
}: {
  name: string; status: "connected" | "disconnected" | "error";
  icon: React.ElementType; description: string; color: string;
}) {
  return (
    <div className="flex items-center gap-4 p-4 rounded-xl border border-border bg-muted/40">
      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0", color)}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-foreground">{name}</span>
          <span className={cn(
            "text-[10px] font-semibold px-2 py-0.5 rounded-full",
            status === "connected" ? "bg-success/10 text-success" :
            status === "error" ? "bg-critical/10 text-critical" :
            "bg-muted text-muted-foreground"
          )}>
            {status === "connected" ? "● Connected" : status === "error" ? "● Error" : "● Disconnected"}
          </span>
        </div>
        <p className="text-xs text-muted-foreground mt-0.5 truncate">{description}</p>
      </div>
      <Button variant="outline" size="sm">
        {status === "connected" ? "Configure" : "Connect"}
      </Button>
    </div>
  );
}

export default function Settings() {
  const [showApiKey, setShowApiKey] = useState(false);
  const [notifPrefs, setNotifPrefs] = useState({
    critical: true, warning: true, daily: true,
    email: true, sms: false, slack: true,
    workOrder: true, aiInsights: false,
  });

  const handleSave = (section: string) => {
    toast.success(`${section} saved`, { description: "Your changes have been applied." });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Configure your account, notifications, AI models, and integrations
          </p>
        </div>
        <Badge variant="outline" className="flex items-center gap-1.5 self-start sm:self-auto">
          <Activity className="w-3.5 h-3.5 text-success" />
          System Online · v2.1.0
        </Badge>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="flex flex-wrap gap-1 h-auto p-1">
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <User className="w-4 h-4" /><span className="hidden sm:inline">Profile</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="w-4 h-4" /><span className="hidden sm:inline">Notifications</span>
          </TabsTrigger>
          <TabsTrigger value="ai" className="flex items-center gap-2">
            <BrainCircuit className="w-4 h-4" /><span className="hidden sm:inline">AI Models</span>
          </TabsTrigger>
          <TabsTrigger value="integrations" className="flex items-center gap-2">
            <Network className="w-4 h-4" /><span className="hidden sm:inline">Integrations</span>
          </TabsTrigger>
          <TabsTrigger value="thresholds" className="flex items-center gap-2">
            <Sliders className="w-4 h-4" /><span className="hidden sm:inline">Thresholds</span>
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2">
            <Shield className="w-4 h-4" /><span className="hidden sm:inline">Security</span>
          </TabsTrigger>
          <TabsTrigger value="data" className="flex items-center gap-2">
            <Database className="w-4 h-4" /><span className="hidden sm:inline">Data</span>
          </TabsTrigger>
        </TabsList>

        {/* ─── Profile ─────────────────────────────────────────────────── */}
        <TabsContent value="profile">
          <div className="space-y-4">
            <div className="card-elevated p-6 space-y-6">
              <h2 className="text-base font-semibold text-foreground">Profile Information</h2>
              <div className="flex flex-col sm:flex-row items-start gap-6">
                <div className="relative">
                  <div className="w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center">
                    <User className="w-10 h-10 text-primary-foreground" />
                  </div>
                  <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-success rounded-full border-2 border-card" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-foreground">Admin User</p>
                  <p className="text-xs text-muted-foreground">admin@mirakilabs.com</p>
                  <p className="text-xs text-primary mt-1">System Administrator</p>
                  <Button variant="outline" size="sm" className="mt-3">Change Photo</Button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { id: "firstName", label: "First Name",  defaultValue: "Admin" },
                  { id: "lastName",  label: "Last Name",   defaultValue: "User" },
                  { id: "email",     label: "Email",       defaultValue: "admin@mirakilabs.com", type: "email" },
                  { id: "phone",     label: "Phone",       defaultValue: "+91 98765 43210", type: "tel" },
                  { id: "plant",     label: "Primary Plant",defaultValue: "Plant A – Manufacturing" },
                  { id: "timezone",  label: "Timezone",    defaultValue: "Asia/Kolkata (IST)" },
                ].map(f => (
                  <div key={f.id} className="space-y-1.5">
                    <Label htmlFor={f.id} className="text-xs">{f.label}</Label>
                    <Input id={f.id} type={f.type ?? "text"} defaultValue={f.defaultValue} className="text-sm" />
                  </div>
                ))}
                <div className="space-y-1.5 md:col-span-2">
                  <Label className="text-xs">Role</Label>
                  <Input defaultValue="System Administrator" disabled className="text-sm" />
                </div>
              </div>
              <Button onClick={() => handleSave("Profile")}>Save Changes</Button>
            </div>

            {/* System Info */}
            <div className="card-elevated p-6 space-y-4">
              <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
                <Server className="w-4 h-4 text-muted-foreground" />System Information
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                {[
                  { label: "Application", value: "Miraki PM Suite" },
                  { label: "Version",     value: "v2.1.0" },
                  { label: "Build",       value: "20260305-prod" },
                  { label: "AI Engine",   value: "Ensemble v3.4.1" },
                  { label: "DB Size",     value: "12.4 GB" },
                  { label: "Uptime",      value: "14d 6h 22m" },
                ].map(i => (
                  <div key={i.label} className="bg-muted/50 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground">{i.label}</p>
                    <p className="text-sm font-medium text-foreground mt-0.5">{i.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* ─── Notifications ───────────────────────────────────────────── */}
        <TabsContent value="notifications">
          <div className="space-y-4">
            <div className="card-elevated p-6 space-y-4">
              <h2 className="text-base font-semibold text-foreground">Alert Notifications</h2>
              {(Object.entries({
                critical:   { icon: AlertTriangle, title: "Critical Alerts",    desc: "Immediate notifications for critical equipment failures" },
                warning:    { icon: Bell,          title: "Warning Alerts",     desc: "Early-warning notifications before issues escalate" },
                workOrder:  { icon: CheckCircle2,  title: "Work Order Updates", desc: "Status changes on assigned work orders" },
                aiInsights: { icon: BrainCircuit,  title: "AI Insights",        desc: "New AI-generated maintenance recommendations" },
                daily:      { icon: Clock,         title: "Daily Digest",       desc: "Summarised daily health report at 08:00 IST" },
              }) as [keyof typeof notifPrefs, { icon: React.ElementType; title: string; desc: string }][]).map(([key, cfg]) => (
                <SettingRow key={key} icon={cfg.icon} title={cfg.title} description={cfg.desc}>
                  <Switch
                    checked={notifPrefs[key]}
                    onCheckedChange={v => setNotifPrefs(p => ({ ...p, [key]: v }))}
                  />
                </SettingRow>
              ))}
            </div>

            <div className="card-elevated p-6 space-y-4">
              <h2 className="text-base font-semibold text-foreground">Delivery Channels</h2>
              {(Object.entries({
                email: { icon: Mail,         title: "Email",         desc: "admin@mirakilabs.com" },
                sms:   { icon: Smartphone,   title: "SMS",           desc: "+91 98765 43210" },
                slack: { icon: MessageSquare,title: "Slack",         desc: "#alerts-prod channel" },
              }) as [keyof typeof notifPrefs, { icon: React.ElementType; title: string; desc: string }][]).map(([key, cfg]) => (
                <SettingRow key={key} icon={cfg.icon} title={cfg.title} description={cfg.desc}>
                  <Switch
                    checked={notifPrefs[key]}
                    onCheckedChange={v => setNotifPrefs(p => ({ ...p, [key]: v }))}
                  />
                </SettingRow>
              ))}
            </div>
            <Button onClick={() => handleSave("Notification preferences")}>Save Preferences</Button>
          </div>
        </TabsContent>

        {/* ─── AI Models ───────────────────────────────────────────────── */}
        <TabsContent value="ai">
          <div className="space-y-4">
            <div className="card-elevated p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
                  <BrainCircuit className="w-4 h-4 text-primary" />AI Engine Configuration
                </h2>
                <Badge className="bg-success/10 text-success border-success/30">Active</Badge>
              </div>

              {/* Model status cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { name: "LSTM Failure Predictor",     version: "v3.4.1", acc: 94.2, status: "active"    },
                  { name: "XGBoost Anomaly Detector",   version: "v2.8.0", acc: 91.7, status: "active"    },
                  { name: "Deep Neural Network (DNN)",  version: "v1.9.3", acc: 89.5, status: "active"    },
                  { name: "Bayesian RUL Estimator",     version: "v4.1.0", acc: 92.1, status: "active"    },
                  { name: "RL Scheduling Optimizer",    version: "v1.2.0", acc: 87.3, status: "standby"   },
                  { name: "Multivariate ARIMA",         version: "v2.1.1", acc: 85.0, status: "disabled"  },
                ].map(m => (
                  <div key={m.name} className="flex items-center gap-3 p-3 rounded-xl border border-border bg-muted/30">
                    <div className={cn(
                      "w-2 h-2 rounded-full flex-shrink-0",
                      m.status === "active" ? "bg-success" : m.status === "standby" ? "bg-warning" : "bg-muted-foreground"
                    )} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-foreground truncate">{m.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] text-muted-foreground">{m.version}</span>
                        <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-primary rounded-full" style={{ width: `${m.acc}%` }} />
                        </div>
                        <span className="text-[10px] font-medium text-foreground">{m.acc}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-border">
                <div className="space-y-1.5">
                  <Label className="text-xs">Prediction Horizon</Label>
                  <Select defaultValue="7d">
                    <SelectTrigger className="text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="24h">24 Hours</SelectItem>
                      <SelectItem value="3d">3 Days</SelectItem>
                      <SelectItem value="7d">7 Days</SelectItem>
                      <SelectItem value="30d">30 Days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Confidence Threshold</Label>
                  <Select defaultValue="85">
                    <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="75">75% minimum</SelectItem>
                      <SelectItem value="80">80% minimum</SelectItem>
                      <SelectItem value="85">85% minimum</SelectItem>
                      <SelectItem value="90">90% minimum</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Inference Interval</Label>
                  <Select defaultValue="15">
                    <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">Every 5 seconds</SelectItem>
                      <SelectItem value="15">Every 15 seconds</SelectItem>
                      <SelectItem value="60">Every 1 minute</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Auto-Retraining</Label>
                  <Select defaultValue="weekly">
                    <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                      <SelectItem value="off">Off</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="card-elevated p-6 space-y-4">
              <h2 className="text-base font-semibold text-foreground">Model Performance</h2>
              <div className="space-y-3">
                {[
                  { metric: "Overall Accuracy",      value: 94.2,  color: "bg-success" },
                  { metric: "Precision",             value: 91.8,  color: "bg-primary" },
                  { metric: "Recall",                value: 93.5,  color: "bg-primary" },
                  { metric: "F1 Score",              value: 92.6,  color: "bg-success" },
                  { metric: "False Positive Rate",   value: 6.5,   color: "bg-warning" },
                ].map(m => (
                  <div key={m.metric} className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground w-44 flex-shrink-0">{m.metric}</span>
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div className={cn("h-full rounded-full", m.color)} style={{ width: `${m.value}%` }} />
                    </div>
                    <span className="text-xs font-medium text-foreground w-12 text-right">{m.value}%</span>
                  </div>
                ))}
              </div>
              <Button variant="outline" size="sm" onClick={() => toast.info("Model retraining scheduled")}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Retrain Models Now
              </Button>
            </div>
            <Button onClick={() => handleSave("AI configuration")}>Save AI Settings</Button>
          </div>
        </TabsContent>

        {/* ─── Integrations ────────────────────────────────────────────── */}
        <TabsContent value="integrations">
          <div className="space-y-4">
            <div className="card-elevated p-6 space-y-4">
              <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
                <Link className="w-4 h-4 text-muted-foreground" />Connected Systems
              </h2>
              <div className="space-y-3">
                <IntegrationCard name="SAP ERP" status="connected"    icon={Cloud}   description="Syncing work orders & cost data" color="bg-blue-600" />
                <IntegrationCard name="SCADA System"  status="connected"    icon={Server}  description="Real-time PLC data via OPC-UA" color="bg-orange-600" />
                <IntegrationCard name="IBM Maximo CMMS" status="connected" icon={Database} description="Maintenance records & asset registry" color="bg-purple-600" />
                <IntegrationCard name="Slack"        status="connected"    icon={MessageSquare} description="#alerts-prod · #maintenance-team" color="bg-green-600" />
                <IntegrationCard name="Power BI"     status="disconnected" icon={Activity} description="Executive dashboard export" color="bg-yellow-600" />
                <IntegrationCard name="AWS IoT Core" status="error"        icon={Zap}     description="Connection timeout – check credentials" color="bg-red-600" />
              </div>
            </div>

            <div className="card-elevated p-6 space-y-4">
              <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
                <Key className="w-4 h-4 text-muted-foreground" />API Access
              </h2>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">API Key</Label>
                  <div className="flex gap-2">
                    <Input
                      type={showApiKey ? "text" : "password"}
                      defaultValue="mk_prod_4xk9j2mN8qL7vR3pW5hY1tZ6bC0dE"
                      className="text-sm font-mono"
                      readOnly
                    />
                    <Button variant="outline" size="sm" onClick={() => setShowApiKey(v => !v)}>
                      {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => toast.success("API key copied")}>
                      Copy
                    </Button>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 p-3 rounded-lg">
                  <Info className="w-3.5 h-3.5 flex-shrink-0" />
                  Your API key grants full access. Never expose it in client-side code or public repositories.
                </div>
                <Button variant="outline" size="sm" onClick={() => toast.info("New API key generated — previous key invalidated.")}>
                  Regenerate Key
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* ─── Thresholds ──────────────────────────────────────────────── */}
        <TabsContent value="thresholds">
          <div className="card-elevated p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
                <Sliders className="w-4 h-4 text-muted-foreground" />Global Alert Thresholds
              </h2>
              <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 px-2.5 py-1.5 rounded-full">
                <Info className="w-3 h-3" />Per-asset overrides in Asset Settings
              </div>
            </div>

            <div className="space-y-6">
              {[
                {
                  sensor: "Vibration",    unit: "mm/s",
                  warning: "4.0", critical: "6.0",
                  typical: "0–3",
                },
                {
                  sensor: "Temperature", unit: "°C",
                  warning: "85", critical: "105",
                  typical: "40–75",
                },
                {
                  sensor: "Pressure",    unit: "bar",
                  warning: "12", critical: "15",
                  typical: "4–10",
                },
                {
                  sensor: "Current",     unit: "A",
                  warning: "120", critical: "145",
                  typical: "30–100",
                },
                {
                  sensor: "RPM Deviation", unit: "%",
                  warning: "8", critical: "15",
                  typical: "< 5%",
                },
                {
                  sensor: "Health Score", unit: "%",
                  warning: "65", critical: "40",
                  typical: "> 75%",
                },
              ].map(t => (
                <div key={t.sensor} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                  <div>
                    <p className="text-sm font-medium text-foreground">{t.sensor}</p>
                    <p className="text-xs text-muted-foreground">Normal: {t.typical}</p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-warning inline-block" />
                      Warning ({t.unit})
                    </Label>
                    <Input defaultValue={t.warning} type="number" className="text-sm" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-critical inline-block" />
                      Critical ({t.unit})
                    </Label>
                    <Input defaultValue={t.critical} type="number" className="text-sm" />
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="w-full text-xs">Reset</Button>
                  </div>
                </div>
              ))}
            </div>
            <Button onClick={() => handleSave("Threshold configuration")}>Apply Thresholds</Button>
          </div>
        </TabsContent>

        {/* ─── Security ────────────────────────────────────────────────── */}
        <TabsContent value="security">
          <div className="space-y-4">
            <div className="card-elevated p-6 space-y-4">
              <h2 className="text-base font-semibold text-foreground">Change Password</h2>
              <div className="space-y-3 max-w-md">
                {[
                  { id: "curPw", label: "Current Password" },
                  { id: "newPw", label: "New Password" },
                  { id: "confPw", label: "Confirm New Password" },
                ].map(f => (
                  <div key={f.id} className="space-y-1.5">
                    <Label htmlFor={f.id} className="text-xs">{f.label}</Label>
                    <Input id={f.id} type="password" className="text-sm" />
                  </div>
                ))}
              </div>
              <Button onClick={() => handleSave("Password")}>Update Password</Button>
            </div>

            <div className="card-elevated p-6 space-y-4">
              <h2 className="text-base font-semibold text-foreground">Access Control</h2>
              {[
                { icon: Shield,         title: "Two-Factor Authentication", desc: "TOTP via authenticator app", defaultChecked: false },
                { icon: Clock,          title: "Session Timeout",           desc: "Auto-logout after 30 minutes of inactivity", defaultChecked: true },
                { icon: Activity,       title: "Audit Log",                 desc: "Track all user actions and system changes", defaultChecked: true },
                { icon: AlertTriangle,  title: "Login Alerts",              desc: "Email alert on new device login", defaultChecked: true },
              ].map(s => (
                <SettingRow key={s.title} icon={s.icon} title={s.title} description={s.desc}>
                  <Switch defaultChecked={s.defaultChecked} />
                </SettingRow>
              ))}
            </div>

            <div className="card-elevated p-6 space-y-3">
              <h2 className="text-base font-semibold text-foreground">Active Sessions</h2>
              {[
                { device: "Chrome · Windows 11", location: "Mumbai, IN", time: "Current session", current: true },
                { device: "Safari · iPhone 15",  location: "Mumbai, IN", time: "2 hours ago",     current: false },
                { device: "Chrome · MacBook Pro",location: "Pune, IN",   time: "Yesterday",       current: false },
              ].map((s, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                  <div>
                    <p className="text-sm text-foreground font-medium flex items-center gap-2">
                      {s.device}
                      {s.current && <span className="text-[10px] bg-success/10 text-success px-1.5 py-0.5 rounded-full">Current</span>}
                    </p>
                    <p className="text-xs text-muted-foreground">{s.location} · {s.time}</p>
                  </div>
                  {!s.current && (
                    <Button variant="outline" size="sm" className="text-xs text-critical hover:text-critical">
                      Revoke
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* ─── Data ────────────────────────────────────────────────────── */}
        <TabsContent value="data">
          <div className="space-y-4">
            <div className="card-elevated p-6 space-y-4">
              <h2 className="text-base font-semibold text-foreground">Storage & Retention</h2>
              <div className="space-y-4">
                <div className="bg-muted/40 p-4 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-foreground">Database Storage</span>
                    <span className="text-sm font-bold text-foreground">12.4 GB / 50 GB</span>
                  </div>
                  <Progress value={24.8} className="h-2" />
                  <p className="text-xs text-muted-foreground mt-2">24.8% used · Estimated full in ~8 months</p>
                </div>
                <div className="grid grid-cols-3 gap-3 text-center text-sm">
                  {[
                    { label: "Sensor History",  size: "8.2 GB",  retention: "12 months" },
                    { label: "AI Models",       size: "2.1 GB",  retention: "Permanent" },
                    { label: "Audit Logs",       size: "0.9 GB",  retention: "24 months" },
                  ].map(d => (
                    <div key={d.label} className="bg-muted/40 p-3 rounded-xl">
                      <p className="text-lg font-bold text-foreground">{d.size}</p>
                      <p className="text-xs text-muted-foreground">{d.label}</p>
                      <p className="text-[10px] text-muted-foreground mt-1">{d.retention}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="card-elevated p-6 space-y-3">
              <h2 className="text-base font-semibold text-foreground">Data Operations</h2>
              <SettingRow icon={Download} title="Export All Data" description="Download sensor history, alerts, and maintenance records as CSV / JSON">
                <Button variant="outline" size="sm" onClick={() => toast.success("Export started", { description: "Your data export will be ready in ~2 minutes." })}>
                  <Download className="w-4 h-4 mr-2" />Export
                </Button>
              </SettingRow>
              <SettingRow icon={RefreshCw} title="Backup Now" description="Create an immediate backup of all configuration and history">
                <Button variant="outline" size="sm" onClick={() => toast.success("Backup initiated")}>
                  <RefreshCw className="w-4 h-4 mr-2" />Backup
                </Button>
              </SettingRow>
              <SettingRow icon={Database} title="Data Retention Policy" description="Configure how long sensor and alert history is kept">
                <Select defaultValue="12m">
                  <SelectTrigger className="w-32 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3m">3 Months</SelectItem>
                    <SelectItem value="6m">6 Months</SelectItem>
                    <SelectItem value="12m">12 Months</SelectItem>
                    <SelectItem value="24m">24 Months</SelectItem>
                  </SelectContent>
                </Select>
              </SettingRow>
              <SettingRow icon={Trash2} title="Delete All Data" description="Permanently erase all sensor history and logs — cannot be undone" danger>
                <Button variant="destructive" size="sm" onClick={() => toast.error("This action is disabled in demo mode.")}>
                  <Trash2 className="w-4 h-4 mr-2" />Delete
                </Button>
              </SettingRow>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
