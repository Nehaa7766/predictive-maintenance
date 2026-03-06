import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2, Activity, Shield, TrendingUp, BrainCircuit, Cpu, Zap, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

const FEATURES = [
  { icon: BrainCircuit, title: "AI Failure Prediction", desc: "98.3% accuracy ensemble ML models" },
  { icon: Activity, title: "Real-time Monitoring", desc: "Live sensor data from all assets" },
  { icon: Shield, title: "Anomaly Detection", desc: "LSTM autoencoder pattern recognition" },
  { icon: TrendingUp, title: "Cost Optimization", desc: "Up to 45% reduction in downtime" },
];

const STATS = [
  { value: "98%", label: "Prediction Accuracy" },
  { value: "45%", label: "Downtime Reduction" },
  { value: "$2.1M", label: "Avg. Annual Savings" },
  { value: "3h", label: "Avg. MTTR" },
];

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@mirakilabs.com");
  const [password, setPassword] = useState("demo@2026");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    setIsLoading(false);
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-background">
      {/* Left side – Branding */}
      <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden flex-col">
        {/* Background gradient */}
        <div className="absolute inset-0 gradient-primary" />
        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />
        {/* Glowing orbs */}
        <div className="absolute top-1/4 right-1/4 w-64 h-64 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 rounded-full bg-white/5 blur-3xl" />

        <div className="relative flex flex-col h-full p-12">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-auto">
            <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20">
              <Cpu className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Miraki Labs</h1>
              <p className="text-sm text-white/70">Industrial AI Platform</p>
            </div>
          </div>

          {/* Main Copy */}
          <div className="my-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 border border-white/20 rounded-full text-white/80 text-xs mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
              </span>
              Live predictive monitoring active
            </div>
            <h2 className="text-5xl font-bold text-white leading-tight mb-4">
              AI-Powered<br />
              Predictive<br />
              Maintenance
            </h2>
            <p className="text-xl text-white/70 mb-10 max-w-md">
              Prevent failures before they happen. Real-time AI analysis across your entire asset fleet.
            </p>

            {/* Feature List */}
            <div className="grid grid-cols-1 gap-4 mb-10">
              {FEATURES.map((feature) => (
                <div key={feature.title} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center flex-shrink-0">
                    <feature.icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{feature.title}</p>
                    <p className="text-xs text-white/60">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-4 pt-8 border-t border-white/10">
              {STATS.map(stat => (
                <div key={stat.label} className="text-center">
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                  <p className="text-[11px] text-white/60 mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-white/40 mt-auto">© 2026 Miraki Labs · Industrial AI Platform · v2.1.0</p>
        </div>
      </div>

      {/* Right side – Login */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-16 bg-background">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="inline-flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl gradient-primary flex items-center justify-center">
                <Cpu className="w-6 h-6 text-primary-foreground" />
              </div>
              <div className="text-left">
                <h1 className="text-xl font-bold text-foreground">Miraki Labs</h1>
                <p className="text-xs text-muted-foreground">Industrial AI Platform</p>
              </div>
            </div>
          </div>

          {/* Header */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-foreground">Welcome back</h2>
            <p className="text-muted-foreground mt-2">Sign in to access the predictive maintenance dashboard</p>
          </div>

          {/* Demo hint */}
          <div className="mb-6 p-3.5 rounded-xl bg-primary/5 border border-primary/20">
            <div className="flex items-start gap-2">
              <Zap className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-foreground">Demo Mode</p>
                <p className="text-xs text-muted-foreground mt-0.5">Credentials are pre-filled. Click Sign In to explore.</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-medium">Email address</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@mirakilabs.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-11"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-sm font-medium">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-11 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="remember"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                />
                <Label htmlFor="remember" className="text-sm font-normal cursor-pointer text-muted-foreground">
                  Remember me
                </Label>
              </div>
              <button type="button" className="text-sm text-primary hover:text-primary/80 font-medium transition-colors">
                Forgot password?
              </button>
            </div>

            <Button type="submit" className="w-full h-11 text-sm font-medium" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Authenticating...
                </>
              ) : (
                "Sign in to Dashboard"
              )}
            </Button>
          </form>

          {/* Quick access users */}
          <div className="mt-6 p-4 rounded-xl bg-muted/50 border border-border">
            <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wide">Quick Access Roles</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { role: 'Admin', email: 'admin@mirakilabs.com' },
                { role: 'Engineer', email: 'engineer@mirakilabs.com' },
                { role: 'Viewer', email: 'viewer@mirakilabs.com' },
              ].map(user => (
                <button
                  key={user.role}
                  type="button"
                  className="p-2 rounded-lg bg-background border border-border hover:border-primary/40 hover:bg-primary/5 transition-all text-center"
                  onClick={() => setEmail(user.email)}
                >
                  <p className="text-xs font-medium text-foreground">{user.role}</p>
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-6">
            © 2026 Miraki Labs · Industrial AI Platform · v2.1.0
          </p>
        </div>
      </div>
    </div>
  );
}
