import { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Box, Bell, ClipboardList, BarChart3, Settings,
  ChevronLeft, ChevronRight, Wifi, WifiOff, BrainCircuit, Activity,
  Cpu, Zap, CalendarDays
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSimulation } from "@/hooks/useSimulation";
import { Badge } from "@/components/ui/badge";

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
  showBadge?: boolean;
  aiTag?: boolean;
}

const navigation: NavItem[] = [
  { name: "Dashboard",   href: "/dashboard",   icon: LayoutDashboard },
  { name: "Assets",      href: "/assets",       icon: Box },
  { name: "Alerts",      href: "/alerts",       icon: Bell, showBadge: true },
  { name: "Work Orders", href: "/work-orders",  icon: ClipboardList },
  { name: "AI Insights", href: "/ai-insights",  icon: BrainCircuit, aiTag: true },
  { name: "Scheduler",   href: "/scheduler",    icon: CalendarDays },
  { name: "Reports",     href: "/reports",      icon: BarChart3 },
  { name: "Settings",    href: "/settings",     icon: Settings },
];

interface AppSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function AppSidebar({ collapsed, onToggle }: AppSidebarProps) {
  const location = useLocation();
  const [isConnected] = useState(true);
  const { systemMetrics, assets } = useSimulation();
  const [pulse, setPulse] = useState(false);

  const criticalCount = systemMetrics.criticalAlerts + systemMetrics.warningAlerts;

  // Animate pulse on new data
  useEffect(() => {
    setPulse(true);
    const t = setTimeout(() => setPulse(false), 500);
    return () => clearTimeout(t);
  }, [systemMetrics.criticalAlerts]);

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen bg-sidebar transition-all duration-300 flex flex-col border-r border-sidebar-border",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-sidebar-border flex-shrink-0">
        {!collapsed && (
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center flex-shrink-0 shadow-md">
              <Cpu className="w-5 h-5 text-primary-foreground" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-bold text-sidebar-foreground leading-tight">Miraki Labs</span>
              <span className="text-[10px] text-sidebar-foreground/50 leading-tight">Predictive Maintenance</span>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center mx-auto shadow-md">
            <Cpu className="w-5 h-5 text-primary-foreground" />
          </div>
        )}
      </div>

      {/* System Health Strip */}
      {!collapsed && (
        <div className="px-3 py-2.5 border-b border-sidebar-border bg-sidebar-accent/30 flex-shrink-0">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-medium text-sidebar-foreground/60 uppercase tracking-wide">Fleet Health</span>
            <div className="flex items-center gap-1">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-success" />
              </span>
              <span className="text-[10px] text-success">LIVE</span>
            </div>
          </div>
          <div className="h-1.5 bg-sidebar-border rounded-full overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500",
                systemMetrics.overallHealth > 75 ? "bg-success" : systemMetrics.overallHealth > 50 ? "bg-warning" : "bg-critical"
              )}
              style={{ width: `${systemMetrics.overallHealth}%` }}
            />
          </div>
          <div className="flex items-center justify-between mt-1">
            <span className="text-[10px] text-sidebar-foreground/50">{systemMetrics.overallHealth}% healthy</span>
            {criticalCount > 0 && (
              <span className="text-[10px] text-critical font-medium">{criticalCount} alerts</span>
            )}
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        <ul className="space-y-0.5">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href ||
              (item.href === '/assets' && location.pathname.startsWith('/assets'));
            const alertCount = item.showBadge ? criticalCount : 0;
            return (
              <li key={item.name}>
                <NavLink
                  to={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all relative",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-primary shadow-sm"
                      : "text-sidebar-foreground/65 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                  )}
                >
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-primary rounded-r-full" />
                  )}
                  <item.icon className={cn("w-5 h-5 flex-shrink-0", item.aiTag && "text-primary")} />
                  {!collapsed && (
                    <div className="flex items-center justify-between flex-1 min-w-0">
                      <span className="truncate">{item.name}</span>
                      {alertCount > 0 && item.showBadge && (
                        <span className="flex-shrink-0 ml-1 bg-critical text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                          {alertCount > 99 ? '99+' : alertCount}
                        </span>
                      )}
                      {item.aiTag && (
                        <span className="text-[9px] bg-primary/20 text-primary px-1.5 py-0.5 rounded-full font-medium flex-shrink-0">AI</span>
                      )}
                    </div>
                  )}
                  {collapsed && alertCount > 0 && item.showBadge && (
                    <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-critical rounded-full" />
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>

        {/* Divider & Asset Summary */}
        {!collapsed && (
          <div className="mt-4 pt-4 border-t border-sidebar-border">
            <p className="text-[10px] font-semibold text-sidebar-foreground/40 uppercase tracking-wide px-3 mb-2">Quick Stats</p>
            <div className="space-y-2 px-3">
              {[
                {
                  label: 'Critical Assets',
                  value: assets.filter(a => a.severity === 'critical').length,
                  color: 'text-critical',
                  dot: 'bg-critical',
                },
                {
                  label: 'Running Assets',
                  value: assets.filter(a => a.status === 'running').length,
                  color: 'text-success',
                  dot: 'bg-success',
                },
                {
                  label: 'Work Orders',
                  value: systemMetrics.activeWorkOrders,
                  color: 'text-warning',
                  dot: 'bg-warning',
                },
              ].map(stat => (
                <div key={stat.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className={cn("w-1.5 h-1.5 rounded-full", stat.dot)} />
                    <span className="text-[11px] text-sidebar-foreground/55">{stat.label}</span>
                  </div>
                  <span className={cn("text-[11px] font-bold", stat.color)}>{stat.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Connection Status + Version */}
      <div className="px-3 py-3 border-t border-sidebar-border flex-shrink-0">
        <div className={cn("flex items-center gap-2 text-xs", collapsed ? "justify-center" : "")}>
          {isConnected ? (
            <>
              <Wifi className="w-4 h-4 text-success flex-shrink-0" />
              {!collapsed && (
                <div className="flex-1 flex items-center justify-between">
                  <span className="text-sidebar-foreground/60">Connected</span>
                  <span className="text-[10px] text-sidebar-foreground/40">v2.1.0</span>
                </div>
              )}
            </>
          ) : (
            <>
              <WifiOff className="w-4 h-4 text-critical flex-shrink-0" />
              {!collapsed && <span className="text-sidebar-foreground/60">Disconnected</span>}
            </>
          )}
        </div>
      </div>

      {/* Toggle Button */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-card border border-border shadow-md flex items-center justify-center hover:bg-muted transition-colors z-10"
      >
        {collapsed ? (
          <ChevronRight className="w-3.5 h-3.5 text-foreground" />
        ) : (
          <ChevronLeft className="w-3.5 h-3.5 text-foreground" />
        )}
      </button>
    </aside>
  );
}
