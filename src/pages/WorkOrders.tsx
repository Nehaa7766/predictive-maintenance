import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ClipboardList, Search, Filter, Plus, Clock, CheckCircle2, AlertTriangle,
  ChevronRight, User, Calendar, DollarSign, Wrench, Zap, RefreshCw,
  LayoutGrid, LayoutList, ArrowUpDown, TrendingUp, Package, XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useWorkOrders } from "@/hooks/useSimulation";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { WorkOrder, WorkOrderPriority, WorkOrderStatus } from "@/types";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  if (diff < 60000) return `${Math.floor(diff / 1000)}s ago`;
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
}

function daysUntilDue(ts: number): number {
  return Math.floor((ts - Date.now()) / 86_400_000);
}

function priorityOrder(p: WorkOrderPriority): number {
  return { critical: 0, high: 1, medium: 2, low: 3 }[p];
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function PriorityBadge({ priority }: { priority: WorkOrderPriority }) {
  const styles: Record<WorkOrderPriority, string> = {
    critical: "bg-critical/10 text-critical border-critical/30",
    high:     "bg-warning/10 text-warning border-warning/30",
    medium:   "bg-primary/10 text-primary border-primary/30",
    low:      "bg-muted text-muted-foreground border-border",
  };
  return (
    <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border uppercase tracking-wide", styles[priority])}>
      {priority}
    </span>
  );
}

function StatusBadge({ status }: { status: WorkOrderStatus }) {
  const cfg: Record<WorkOrderStatus, { label: string; icon: React.ElementType; cls: string }> = {
    pending:       { label: "Pending",     icon: Clock,        cls: "bg-muted text-muted-foreground border-border" },
    "in-progress": { label: "In Progress", icon: RefreshCw,    cls: "bg-primary/10 text-primary border-primary/30" },
    completed:     { label: "Completed",   icon: CheckCircle2, cls: "bg-success/10 text-success border-success/30" },
    cancelled:     { label: "Cancelled",   icon: XCircle,      cls: "bg-muted text-muted-foreground border-border" },
  };
  const { label, icon: Icon, cls } = cfg[status];
  return (
    <span className={cn("flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border", cls)}>
      <Icon className="w-2.5 h-2.5" />
      {label}
    </span>
  );
}

function TypeBadge({ type }: { type: WorkOrder['type'] }) {
  const cfg = {
    corrective: { label: "Corrective", cls: "bg-critical/10 text-critical" },
    predictive: { label: "Predictive", cls: "bg-primary/10 text-primary" },
    preventive: { label: "Preventive", cls: "bg-success/10 text-success" },
  };
  const { label, cls } = cfg[type];
  return (
    <span className={cn("text-[10px] font-medium px-2 py-0.5 rounded", cls)}>{label}</span>
  );
}

function WorkOrderCard({ wo, onView }: { wo: WorkOrder; onView: (wo: WorkOrder) => void }) {
  const due = daysUntilDue(wo.dueDate);
  const isOverdue = due < 0 && wo.status !== 'completed';
  const progress = wo.status === 'completed' ? 100 : wo.status === 'in-progress' ? 55 : 0;

  return (
    <div
      className={cn(
        "group card-elevated p-4 hover:shadow-md transition-all cursor-pointer border",
        wo.priority === 'critical' && wo.status !== 'completed'
          ? "border-critical/20 hover:border-critical/40"
          : "border-border hover:border-primary/30"
      )}
      onClick={() => onView(wo)}
    >
      {/* Header */}
      <div className="flex items-start gap-3 mb-3">
        <div className={cn(
          "p-2 rounded-lg flex-shrink-0",
          wo.type === 'corrective' ? "bg-critical/10" : wo.type === 'predictive' ? "bg-primary/10" : "bg-success/10"
        )}>
          {wo.type === 'corrective' ? <AlertTriangle className="w-4 h-4 text-critical" /> :
           wo.type === 'predictive' ? <Zap className="w-4 h-4 text-primary" /> :
           <Wrench className="w-4 h-4 text-success" />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-xs font-mono text-muted-foreground">{wo.id}</span>
            <PriorityBadge priority={wo.priority} />
            <StatusBadge status={wo.status} />
            <TypeBadge type={wo.type} />
          </div>
          <h3 className="text-sm font-semibold text-foreground leading-tight group-hover:text-primary transition-colors">
            {wo.title}
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{wo.description}</p>
        </div>
        <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5 group-hover:text-primary transition-colors" />
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs py-3 border-y border-border/50">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <User className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="truncate">{wo.assignedTo}</span>
        </div>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
          <span className={cn(isOverdue ? "text-critical font-medium" : "")}>
            {isOverdue ? `${Math.abs(due)}d overdue` : due === 0 ? "Due today" : `${due}d left`}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Clock className="w-3.5 h-3.5 flex-shrink-0" />
          <span>{wo.estimatedHours}h est.</span>
        </div>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <DollarSign className="w-3.5 h-3.5 flex-shrink-0" />
          <span>${wo.estimatedCost.toLocaleString()}</span>
        </div>
      </div>

      {/* Parts + Progress */}
      <div className="mt-3 flex items-center gap-3">
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          <Package className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
          <div className="flex gap-1 overflow-hidden">
            {wo.partsRequired.slice(0, 2).map(p => (
              <span key={p} className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded truncate">{p}</span>
            ))}
            {wo.partsRequired.length > 2 && (
              <span className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded flex-shrink-0">
                +{wo.partsRequired.length - 2}
              </span>
            )}
          </div>
        </div>
        {wo.status !== 'pending' && (
          <div className="flex items-center gap-2 flex-shrink-0 w-28">
            <Progress value={progress} className="h-1.5 flex-1" />
            <span className="text-[10px] text-muted-foreground">{progress}%</span>
          </div>
        )}
      </div>

      <p className="text-[10px] text-muted-foreground mt-2">Created {timeAgo(wo.createdAt)}</p>
    </div>
  );
}

// Kanban column
function KanbanColumn({
  title, items, color, onView,
}: {
  title: string; items: WorkOrder[]; color: string; onView: (wo: WorkOrder) => void;
}) {
  return (
    <div className="flex flex-col min-w-[280px] flex-1">
      <div className={cn("flex items-center justify-between px-3 py-2 rounded-t-xl border-t-2", color)}>
        <span className="text-sm font-semibold text-foreground">{title}</span>
        <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full font-medium">{items.length}</span>
      </div>
      <div className="flex-1 bg-muted/30 rounded-b-xl border border-border border-t-0 p-2 space-y-2 min-h-[200px] max-h-[600px] overflow-y-auto">
        {items.length === 0 && (
          <p className="text-xs text-muted-foreground text-center py-6">No work orders</p>
        )}
        {items.map(wo => (
          <div
            key={wo.id}
            className="bg-card border border-border rounded-lg p-3 cursor-pointer hover:shadow-sm hover:border-primary/30 transition-all"
            onClick={() => onView(wo)}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-[10px] font-mono text-muted-foreground">{wo.id}</span>
              <PriorityBadge priority={wo.priority} />
            </div>
            <p className="text-xs font-medium text-foreground line-clamp-2 mb-2">{wo.title}</p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                <User className="w-3 h-3" />{wo.assignedTo.split(' ')[0]}
              </div>
              <TypeBadge type={wo.type} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function WorkOrders() {
  const navigate = useNavigate();
  const { workOrders } = useWorkOrders();

  const [search, setSearch] = useState("");
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterAssignee, setFilterAssignee] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"priority" | "due" | "created">("priority");
  const [viewMode, setViewMode] = useState<"list" | "kanban">("list");
  const [activeTab, setActiveTab] = useState("all");

  const assignees = useMemo(() => Array.from(new Set(workOrders.map(w => w.assignedTo))).sort(), [workOrders]);

  const filtered = useMemo(() => {
    let list = [...workOrders];

    if (activeTab !== "all") list = list.filter(w => w.status === activeTab);

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(w =>
        w.id.toLowerCase().includes(q) ||
        w.title.toLowerCase().includes(q) ||
        w.assetName.toLowerCase().includes(q) ||
        w.assignedTo.toLowerCase().includes(q)
      );
    }

    if (filterPriority !== "all") list = list.filter(w => w.priority === filterPriority);
    if (filterType !== "all") list = list.filter(w => w.type === filterType);
    if (filterAssignee !== "all") list = list.filter(w => w.assignedTo === filterAssignee);

    list.sort((a, b) => {
      if (sortBy === "priority") return priorityOrder(a.priority) - priorityOrder(b.priority);
      if (sortBy === "due")      return a.dueDate - b.dueDate;
      return b.createdAt - a.createdAt;
    });

    return list;
  }, [workOrders, activeTab, search, filterPriority, filterType, filterAssignee, sortBy]);

  const kpis = useMemo(() => ({
    open:       workOrders.filter(w => w.status === 'pending').length,
    inProgress: workOrders.filter(w => w.status === 'in-progress').length,
    overdue:    workOrders.filter(w => w.dueDate < Date.now() && w.status !== 'completed').length,
    completed:  workOrders.filter(w => w.status === 'completed').length,
    totalCost:  workOrders.filter(w => w.status !== 'completed').reduce((s, w) => s + w.estimatedCost, 0),
    criticals:  workOrders.filter(w => w.priority === 'critical' && w.status !== 'completed').length,
  }), [workOrders]);

  const byStatus = (s: string) => filtered.filter(w => w.status === s);

  const handleView = (wo: WorkOrder) => {
    navigate(`/assets/${wo.assetId}`);
  };

  const handleCreate = () => {
    toast.info("New Work Order", {
      description: "Work order creation form — would open a slide-over panel in production.",
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Work Orders</h1>
            <span className="text-xs font-medium text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
              {workOrders.length} total
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Manage maintenance tasks, track progress, and monitor costs
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setViewMode(v => v === 'list' ? 'kanban' : 'list')}
          >
            {viewMode === 'list'
              ? <><LayoutGrid className="w-4 h-4 mr-2" />Kanban</>
              : <><LayoutList className="w-4 h-4 mr-2" />List</>
            }
          </Button>
          <Button size="sm" onClick={handleCreate}>
            <Plus className="w-4 h-4 mr-2" />
            New Work Order
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        {[
          { label: "Open",        value: kpis.open,       icon: ClipboardList,  color: "text-foreground",  bg: "bg-muted" },
          { label: "In Progress", value: kpis.inProgress, icon: RefreshCw,      color: "text-primary",     bg: "bg-primary/10" },
          { label: "Overdue",     value: kpis.overdue,    icon: AlertTriangle,  color: "text-critical",    bg: "bg-critical/10" },
          { label: "Completed",   value: kpis.completed,  icon: CheckCircle2,   color: "text-success",     bg: "bg-success/10" },
          { label: "Critical",    value: kpis.criticals,  icon: Zap,            color: "text-critical",    bg: "bg-critical/10" },
          {
            label: "Est. Cost",
            value: `$${(kpis.totalCost / 1000).toFixed(0)}K`,
            icon: DollarSign,
            color: "text-warning",
            bg: "bg-warning/10",
          },
        ].map((kpi, i) => (
          <div key={i} className="card-elevated p-4">
            <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center mb-2", kpi.bg)}>
              <kpi.icon className={cn("w-4 h-4", kpi.color)} />
            </div>
            <p className={cn("text-2xl font-bold", kpi.color)}>{kpi.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{kpi.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card-elevated p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by ID, title, asset, or technician…"
              className="pl-9 text-sm"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <Select value={filterPriority} onValueChange={setFilterPriority}>
            <SelectTrigger className="w-full sm:w-36 text-sm">
              <Filter className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-full sm:w-36 text-sm">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="corrective">Corrective</SelectItem>
              <SelectItem value="predictive">Predictive</SelectItem>
              <SelectItem value="preventive">Preventive</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterAssignee} onValueChange={setFilterAssignee}>
            <SelectTrigger className="w-full sm:w-44 text-sm">
              <User className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
              <SelectValue placeholder="Assignee" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Technicians</SelectItem>
              {assignees.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={v => setSortBy(v as typeof sortBy)}>
            <SelectTrigger className="w-full sm:w-36 text-sm">
              <ArrowUpDown className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="priority">Sort: Priority</SelectItem>
              <SelectItem value="due">Sort: Due Date</SelectItem>
              <SelectItem value="created">Sort: Created</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Content */}
      {viewMode === 'kanban' ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          <KanbanColumn title="Pending"     items={byStatus('pending')}     color="border-muted-foreground/50" onView={handleView} />
          <KanbanColumn title="In Progress" items={byStatus('in-progress')} color="border-primary"             onView={handleView} />
          <KanbanColumn title="Completed"   items={byStatus('completed')}   color="border-success"            onView={handleView} />
        </div>
      ) : (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex items-center justify-between">
            <TabsList className="bg-muted">
              <TabsTrigger value="all">
                All
                <span className="ml-1.5 text-[10px] bg-muted-foreground/20 px-1.5 py-0.5 rounded-full">{workOrders.length}</span>
              </TabsTrigger>
              <TabsTrigger value="pending">
                Pending
                <span className="ml-1.5 text-[10px] bg-muted-foreground/20 px-1.5 py-0.5 rounded-full">{kpis.open}</span>
              </TabsTrigger>
              <TabsTrigger value="in-progress">
                In Progress
                <span className="ml-1.5 text-[10px] bg-muted-foreground/20 px-1.5 py-0.5 rounded-full">{kpis.inProgress}</span>
              </TabsTrigger>
              <TabsTrigger value="completed">
                Completed
                <span className="ml-1.5 text-[10px] bg-muted-foreground/20 px-1.5 py-0.5 rounded-full">{kpis.completed}</span>
              </TabsTrigger>
            </TabsList>
            <span className="text-xs text-muted-foreground hidden sm:block">
              Showing {filtered.length} of {workOrders.length}
            </span>
          </div>

          {(["all", "pending", "in-progress", "completed"] as const).map(tab => (
            <TabsContent key={tab} value={tab} className="mt-4">
              {filtered.length === 0 ? (
                <div className="card-elevated p-12 text-center">
                  <ClipboardList className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm font-medium text-foreground">No work orders found</p>
                  <p className="text-xs text-muted-foreground mt-1">Try adjusting your filters</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filtered.map(wo => <WorkOrderCard key={wo.id} wo={wo} onView={handleView} />)}
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      )}

      {/* Cost Summary */}
      <div className="card-elevated p-5">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-primary" />
          <h3 className="text-base font-semibold text-foreground">Cost & Efficiency Summary</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          {[
            {
              label: "Total Estimated Cost",
              value: `$${workOrders.filter(w => w.status !== 'completed').reduce((s, w) => s + w.estimatedCost, 0).toLocaleString()}`,
              sub: "Open work orders",
              color: "text-warning",
            },
            {
              label: "Avg. Hours per WO",
              value: `${(workOrders.reduce((s, w) => s + w.estimatedHours, 0) / Math.max(workOrders.length, 1)).toFixed(1)}h`,
              sub: "Estimated per order",
              color: "text-primary",
            },
            {
              label: "Completion Rate",
              value: `${Math.round((kpis.completed / Math.max(workOrders.length, 1)) * 100)}%`,
              sub: "This period",
              color: "text-success",
            },
            {
              label: "Critical Backlog",
              value: kpis.criticals,
              sub: "Requires immediate action",
              color: "text-critical",
            },
          ].map(item => (
            <div key={item.label}>
              <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
              <p className={cn("text-2xl font-bold", item.color)}>{item.value}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{item.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
