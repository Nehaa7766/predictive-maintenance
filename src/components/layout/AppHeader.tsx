import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search, Bell, User, LogOut, Settings, ChevronDown, Menu, BrainCircuit,
  AlertTriangle, CheckCircle2, Shield, Activity
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { useSimulation } from "@/hooks/useSimulation";
import { cn } from "@/lib/utils";
import { SeverityBadge } from "@/components/dashboard/SeverityBadge";

interface AppHeaderProps {
  showSearch?: boolean;
  onMenuClick?: () => void;
}

export function AppHeader({ showSearch = true, onMenuClick }: AppHeaderProps) {
  const navigate = useNavigate();
  const { assets, systemMetrics } = useSimulation();
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);

  const handleLogout = () => {
    setLogoutDialogOpen(false);
    navigate("/");
  };

  // Get top alerts for notification panel
  const topAlerts = assets
    .flatMap(a => a.activeAlerts)
    .sort((a, b) => {
      const sev: Record<string, number> = { critical: 0, warning: 1, normal: 2 };
      return sev[a.severity] - sev[b.severity];
    })
    .slice(0, 5);

  const critCount = systemMetrics.criticalAlerts;
  const totalBadge = systemMetrics.criticalAlerts + systemMetrics.warningAlerts;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/assets?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-card/95 backdrop-blur-sm px-4 lg:px-6">
        {/* Mobile menu button */}
        <Button variant="ghost" size="icon" className="lg:hidden flex-shrink-0" onClick={onMenuClick}>
          <Menu className="h-5 w-5" />
        </Button>

        {/* Search */}
        {showSearch && (
          <form onSubmit={handleSearch} className="flex-1 max-w-sm">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search assets, alerts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9 bg-muted/50 border-0 focus-visible:ring-1 text-sm"
              />
            </div>
          </form>
        )}

        <div className="flex-1" />

        {/* System status chips (hidden on mobile) */}
        <div className="hidden xl:flex items-center gap-2">
          <span className={cn(
            "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border",
            systemMetrics.overallHealth > 75
              ? "bg-success/10 text-success border-success/30"
              : systemMetrics.overallHealth > 50
                ? "bg-warning/10 text-warning border-warning/30"
                : "bg-critical/10 text-critical border-critical/30"
          )}>
            <Shield className="w-3 h-3" />
            Fleet: {systemMetrics.overallHealth}%
          </span>
          {critCount > 0 && (
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-critical/10 text-critical border border-critical/30">
              <AlertTriangle className="w-3 h-3" />
              {critCount} Critical
            </span>
          )}
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/30">
            <BrainCircuit className="w-3 h-3" />
            AI Active
          </span>
        </div>

        {/* Notifications */}
        <DropdownMenu open={notifOpen} onOpenChange={setNotifOpen}>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative flex-shrink-0">
              <Bell className="h-5 w-5" />
              {totalBadge > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center bg-critical text-white text-[9px] font-bold rounded-full px-1">
                  {totalBadge > 99 ? '99+' : totalBadge}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 bg-popover border border-border shadow-xl p-0" sideOffset={8}>
            <div className="p-3 border-b border-border">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-foreground">Notifications</span>
                <Badge className="bg-critical/10 text-critical border-critical/30 text-[10px]" variant="outline">
                  {totalBadge} new
                </Badge>
              </div>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {topAlerts.length === 0 ? (
                <div className="p-6 text-center">
                  <CheckCircle2 className="w-8 h-8 text-success mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">All systems normal</p>
                </div>
              ) : (
                topAlerts.map(alert => (
                  <div
                    key={alert.id}
                    className="flex items-start gap-3 px-3 py-2.5 hover:bg-muted/50 cursor-pointer border-b border-border/50 last:border-0 transition-colors"
                    onClick={() => {
                      navigate(`/assets/${alert.assetId}`);
                      setNotifOpen(false);
                    }}
                  >
                    <AlertTriangle className={cn("w-4 h-4 flex-shrink-0 mt-0.5", alert.severity === 'critical' ? "text-critical" : "text-warning")} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-medium text-foreground truncate">{alert.assetName}</p>
                        <SeverityBadge severity={alert.severity} size="sm" />
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">{alert.type}</p>
                      <p className="text-[10px] text-muted-foreground">{alert.confidence}% confidence · {alert.sensorTrigger}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="p-2 border-t border-border">
              <Button
                variant="ghost"
                className="w-full h-8 text-xs text-primary hover:text-primary"
                onClick={() => { navigate('/alerts'); setNotifOpen(false); }}
              >
                View all alerts
              </Button>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 px-2 flex-shrink-0">
              <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center">
                <User className="w-4 h-4 text-primary-foreground" />
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-semibold text-foreground leading-tight">Admin User</p>
                <p className="text-[10px] text-muted-foreground leading-tight">Plant Manager</p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground hidden md:block" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52 bg-popover border border-border shadow-xl">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium text-foreground">Admin User</p>
                <p className="text-xs leading-none text-muted-foreground">admin@mirakilabs.com</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate("/settings")}>
              <User className="mr-2 h-4 w-4" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate("/settings")}>
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate("/ai-insights")}>
              <BrainCircuit className="mr-2 h-4 w-4" />
              AI Insights
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => setLogoutDialogOpen(true)}
              className="text-critical focus:text-critical"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      {/* Logout Dialog */}
      <Dialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Sign Out</DialogTitle>
            <DialogDescription>
              Are you sure you want to sign out? Your session will be terminated.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setLogoutDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleLogout}>Sign Out</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
