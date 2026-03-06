/**
 * Predictive Maintenance Scheduler
 * AI-optimised maintenance calendar with timeline, Gantt-style view,
 * and recommended schedule from the AI engine.
 */
import { useState, useMemo } from "react";
import {
  Calendar, ChevronLeft, ChevronRight, BrainCircuit, WrenchIcon,
  Clock, DollarSign, User, CheckCircle2, AlertTriangle, Zap,
  BarChart3, Download, Plus, Filter, ListChecks
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useSimulation } from "@/hooks/useSimulation";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { Asset } from "@/types";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December'];
const DAYS   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}
function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

// ─── Types ────────────────────────────────────────────────────────────────────
interface ScheduledEvent {
  id: string;
  assetId: string;
  assetName: string;
  type: 'predictive' | 'preventive' | 'inspection' | 'corrective';
  priority: 'critical' | 'high' | 'medium' | 'low';
  date: string;          // YYYY-MM-DD
  duration: number;      // hours
  technician: string;
  estimatedCost: number;
  aiRecommended: boolean;
  description: string;
  status: 'scheduled' | 'in-progress' | 'completed' | 'overdue';
}

// Build a rich schedule from assets
function buildSchedule(assets: Asset[]): ScheduledEvent[] {
  const today = new Date();
  const events: ScheduledEvent[] = [];
  let seq = 1;

  for (const asset of assets) {
    const nextDate = new Date(asset.nextScheduledMaintenance);
    const daysOut = Math.floor((nextDate.getTime() - today.getTime()) / 86_400_000);

    // AI-recommended event from failure prediction
    if (asset.severity !== 'normal') {
      const urgentOffset = asset.severity === 'critical' ? 1 : Math.floor(asset.rul / 24 / 2);
      const d = new Date(today);
      d.setDate(d.getDate() + Math.max(0, urgentOffset));
      events.push({
        id: `SCH-${String(seq++).padStart(4,'0')}`,
        assetId: asset.id,
        assetName: asset.name,
        type: asset.severity === 'critical' ? 'corrective' : 'predictive',
        priority: asset.severity === 'critical' ? 'critical' : 'high',
        date: d.toISOString().split('T')[0],
        duration: asset.severity === 'critical' ? 6 : 3,
        technician: asset.technician,
        estimatedCost: asset.severity === 'critical' ? 2200 : 900,
        aiRecommended: true,
        description: asset.aiPrediction.recommendations[0]?.action ?? 'AI-recommended maintenance',
        status: asset.severity === 'critical' ? 'overdue' : 'scheduled',
      });
    }

    // Scheduled preventive maintenance
    events.push({
      id: `SCH-${String(seq++).padStart(4,'0')}`,
      assetId: asset.id,
      assetName: asset.name,
      type: 'preventive',
      priority: 'medium',
      date: asset.nextScheduledMaintenance,
      duration: 2,
      technician: asset.technician,
      estimatedCost: 400,
      aiRecommended: false,
      description: 'Scheduled preventive maintenance as per CMMS calendar',
      status: daysOut < 0 ? 'overdue' : 'scheduled',
    });
  }

  // Add some inspections in the coming days
  const inspectionAssets = assets.slice(0, 4);
  inspectionAssets.forEach((asset, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() + i * 3 + 2);
    events.push({
      id: `SCH-${String(seq++).padStart(4,'0')}`,
      assetId: asset.id,
      assetName: asset.name,
      type: 'inspection',
      priority: 'low',
      date: d.toISOString().split('T')[0],
      duration: 1,
      technician: asset.technician,
      estimatedCost: 150,
      aiRecommended: false,
      description: 'Routine visual and sensor inspection',
      status: 'scheduled',
    });
  });

  return events.sort((a, b) => a.date.localeCompare(b.date));
}

// ─── Sub-components ───────────────────────────────────────────────────────────
const TYPE_COLORS = {
  corrective:  'bg-critical/10 text-critical border-critical/30',
  predictive:  'bg-primary/10 text-primary border-primary/30',
  preventive:  'bg-success/10 text-success border-success/30',
  inspection:  'bg-muted text-muted-foreground border-border',
};

const PRIORITY_DOTS: Record<string, string> = {
  critical: 'bg-critical', high: 'bg-warning', medium: 'bg-primary', low: 'bg-success',
};

function EventBadge({ type }: { type: ScheduledEvent['type'] }) {
  return (
    <span className={cn("px-1.5 py-0.5 rounded text-[10px] font-medium border capitalize", TYPE_COLORS[type])}>
      {type}
    </span>
  );
}

interface CalendarProps {
  events: ScheduledEvent[];
  year: number;
  month: number;
  onDayClick: (date: string) => void;
  selectedDate: string | null;
}

function MonthCalendar({ events, year, month, onDayClick, selectedDate }: CalendarProps) {
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay    = getFirstDayOfMonth(year, month);
  const today       = new Date().toISOString().split('T')[0];

  const eventsByDay = useMemo(() => {
    const map = new Map<string, ScheduledEvent[]>();
    for (const ev of events) {
      if (!ev.date.startsWith(`${year}-${String(month + 1).padStart(2,'0')}`)) continue;
      const key = ev.date;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(ev);
    }
    return map;
  }, [events, year, month]);

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  // Pad to full weeks
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div>
      {/* Day headers */}
      <div className="grid grid-cols-7 mb-1">
        {DAYS.map(d => (
          <div key={d} className="py-2 text-center text-xs font-semibold text-muted-foreground">{d}</div>
        ))}
      </div>
      {/* Cells */}
      <div className="grid grid-cols-7 gap-0.5">
        {cells.map((day, idx) => {
          if (!day) return <div key={`empty-${idx}`} className="h-24 rounded-lg" />;
          const dateStr = `${year}-${String(month + 1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
          const dayEvents = eventsByDay.get(dateStr) ?? [];
          const isToday   = dateStr === today;
          const isSelected = dateStr === selectedDate;
          const hasCritical = dayEvents.some(e => e.priority === 'critical');

          return (
            <div
              key={dateStr}
              className={cn(
                "h-24 rounded-lg p-1.5 cursor-pointer transition-all border",
                isSelected ? "border-primary bg-primary/5" :
                isToday    ? "border-primary/40 bg-primary/5" :
                             "border-transparent hover:border-border hover:bg-muted/30"
              )}
              onClick={() => onDayClick(dateStr)}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={cn(
                  "text-xs font-semibold w-6 h-6 flex items-center justify-center rounded-full",
                  isToday ? "bg-primary text-primary-foreground" : "text-foreground"
                )}>{day}</span>
                {hasCritical && <span className="w-1.5 h-1.5 rounded-full bg-critical" />}
              </div>
              <div className="space-y-0.5">
                {dayEvents.slice(0, 3).map(ev => (
                  <div
                    key={ev.id}
                    className={cn(
                      "text-[9px] px-1 py-0.5 rounded truncate font-medium",
                      ev.priority === 'critical' ? "bg-critical/15 text-critical" :
                      ev.priority === 'high'     ? "bg-warning/15 text-warning" :
                      ev.aiRecommended          ? "bg-primary/15 text-primary" :
                                                   "bg-muted text-muted-foreground"
                    )}
                  >
                    {ev.assetName.split(' ').slice(0, 2).join(' ')}
                  </div>
                ))}
                {dayEvents.length > 3 && (
                  <div className="text-[9px] text-muted-foreground pl-1">+{dayEvents.length - 3} more</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function Scheduler() {
  const { assets, systemMetrics } = useSimulation();
  const today = new Date();
  const [year, setYear]           = useState(today.getFullYear());
  const [month, setMonth]         = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(today.toISOString().split('T')[0]);
  const [filterType, setFilterType]     = useState('all');

  const schedule = useMemo(() => buildSchedule(assets), [assets]);

  const filtered = filterType === 'all' ? schedule : schedule.filter(e => e.type === filterType);

  const selectedEvents = selectedDate
    ? filtered.filter(e => e.date === selectedDate)
    : [];

  const upcomingEvents = filtered
    .filter(e => e.date >= today.toISOString().split('T')[0])
    .slice(0, 8);

  const overdueCount = schedule.filter(e => e.status === 'overdue').length;
  const aiCount      = schedule.filter(e => e.aiRecommended).length;
  const totalCost    = schedule.reduce((s, e) => s + e.estimatedCost, 0);

  const prevMonth = () => {
    if (month === 0) { setYear(y => y - 1); setMonth(11); }
    else setMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setYear(y => y + 1); setMonth(0); }
    else setMonth(m => m + 1);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">Maintenance Scheduler</h1>
          <p className="text-sm text-muted-foreground mt-1">
            AI-optimised maintenance calendar · {schedule.length} events scheduled
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />Export
          </Button>
          <Button size="sm" onClick={() => toast.success("New event dialog would open here")}>
            <Plus className="w-4 h-4 mr-2" />Add Event
          </Button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Scheduled', value: schedule.length, icon: <Calendar className="w-4 h-4 text-primary" />, cls: 'text-foreground' },
          { label: 'AI Recommended', value: aiCount, icon: <BrainCircuit className="w-4 h-4 text-primary" />, cls: 'text-primary' },
          { label: 'Overdue', value: overdueCount, icon: <AlertTriangle className="w-4 h-4 text-critical" />, cls: 'text-critical' },
          { label: 'Est. Total Cost', value: `$${(totalCost / 1000).toFixed(0)}K`, icon: <DollarSign className="w-4 h-4 text-success" />, cls: 'text-success' },
        ].map(k => (
          <div key={k.label} className="card-elevated p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-muted">{k.icon}</div>
            <div>
              <p className={cn("text-2xl font-bold", k.cls)}>{k.value}</p>
              <p className="text-xs text-muted-foreground">{k.label}</p>
            </div>
          </div>
        ))}
      </div>

      <Tabs defaultValue="calendar">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <TabsList>
            <TabsTrigger value="calendar">Calendar View</TabsTrigger>
            <TabsTrigger value="list">List View</TabsTrigger>
            <TabsTrigger value="gantt">Timeline View</TabsTrigger>
          </TabsList>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-40 h-9">
              <Filter className="w-3.5 h-3.5 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="corrective">Corrective</SelectItem>
              <SelectItem value="predictive">Predictive (AI)</SelectItem>
              <SelectItem value="preventive">Preventive</SelectItem>
              <SelectItem value="inspection">Inspection</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* ── Calendar View ─────────────────────────────── */}
        <TabsContent value="calendar" className="mt-4">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
            <div className="xl:col-span-2 card-elevated p-5">
              {/* Month navigation */}
              <div className="flex items-center justify-between mb-5">
                <Button variant="ghost" size="sm" onClick={prevMonth}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <h2 className="text-base font-semibold text-foreground">
                  {MONTHS[month]} {year}
                </h2>
                <Button variant="ghost" size="sm" onClick={nextMonth}>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
              <MonthCalendar
                events={filtered}
                year={year}
                month={month}
                onDayClick={setSelectedDate}
                selectedDate={selectedDate}
              />

              {/* Legend */}
              <div className="flex flex-wrap gap-4 mt-4 pt-3 border-t border-border">
                {[
                  { label: 'Critical / Overdue', color: 'bg-critical' },
                  { label: 'AI Recommended', color: 'bg-primary' },
                  { label: 'Preventive', color: 'bg-success' },
                  { label: 'Inspection', color: 'bg-muted-foreground' },
                ].map(l => (
                  <div key={l.label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span className={cn("w-2 h-2 rounded-full", l.color)} />
                    {l.label}
                  </div>
                ))}
              </div>
            </div>

            {/* Day detail panel */}
            <div className="card-elevated p-5">
              <h3 className="text-sm font-semibold text-foreground mb-1">
                {selectedDate
                  ? new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric' })
                  : 'Select a date'}
              </h3>
              <p className="text-xs text-muted-foreground mb-4">
                {selectedEvents.length} event{selectedEvents.length !== 1 ? 's' : ''} scheduled
              </p>
              {selectedEvents.length === 0 ? (
                <div className="text-center py-10">
                  <Calendar className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No events on this date</p>
                  <Button size="sm" variant="outline" className="mt-3 text-xs"
                    onClick={() => toast.success("New event dialog would open here")}>
                    <Plus className="w-3 h-3 mr-1" />Add Event
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedEvents.map(ev => (
                    <div key={ev.id} className={cn(
                      "p-3 rounded-lg border",
                      ev.status === 'overdue' ? "bg-critical/5 border-critical/20" :
                      ev.aiRecommended        ? "bg-primary/5 border-primary/20" :
                                               "bg-muted/40 border-border"
                    )}>
                      <div className="flex items-start gap-2 mb-2">
                        <div className={cn("w-1.5 h-full min-h-[40px] rounded-full flex-shrink-0", PRIORITY_DOTS[ev.priority])} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className="text-xs font-semibold text-foreground">{ev.assetName}</span>
                            {ev.aiRecommended && (
                              <span className="flex items-center gap-0.5 text-[9px] bg-primary/10 text-primary border border-primary/20 px-1.5 py-0.5 rounded-full">
                                <BrainCircuit className="w-2.5 h-2.5" />AI
                              </span>
                            )}
                            <EventBadge type={ev.type} />
                          </div>
                          <p className="text-[11px] text-muted-foreground line-clamp-2">{ev.description}</p>
                          <div className="flex gap-3 mt-2 text-[10px] text-muted-foreground">
                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{ev.duration}h</span>
                            <span className="flex items-center gap-1"><User className="w-3 h-3" />{ev.technician.split(' ')[0]}</span>
                            <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />${ev.estimatedCost.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-1.5 mt-2">
                        <Button size="sm" variant="outline" className="h-6 text-[10px] px-2"
                          onClick={() => toast.success(`Confirmed: ${ev.id}`)}>
                          Confirm
                        </Button>
                        <Button size="sm" variant="ghost" className="h-6 text-[10px] px-2"
                          onClick={() => toast.info("Reschedule dialog")}>
                          Reschedule
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        {/* ── List View ────────────────────────────────── */}
        <TabsContent value="list" className="mt-4">
          <div className="card-elevated overflow-hidden">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="text-base font-semibold text-foreground">Upcoming Maintenance Events</h3>
              <Badge variant="outline" className="text-xs">{filtered.length} events</Badge>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    {['ID','Asset','Type','Priority','Date','Duration','Technician','Cost','AI','Status'].map(h => (
                      <th key={h} className="px-3 py-3 text-xs font-semibold text-muted-foreground text-left whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.slice(0, 20).map(ev => (
                    <tr key={ev.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-3 py-3 text-xs font-mono text-muted-foreground">{ev.id}</td>
                      <td className="px-3 py-3">
                        <p className="text-sm font-medium text-foreground">{ev.assetName}</p>
                        <p className="text-[10px] text-muted-foreground">{ev.assetId}</p>
                      </td>
                      <td className="px-3 py-3"><EventBadge type={ev.type} /></td>
                      <td className="px-3 py-3">
                        <span className={cn("text-xs font-medium flex items-center gap-1.5",
                          ev.priority === 'critical' ? "text-critical" :
                          ev.priority === 'high'     ? "text-warning" :
                          ev.priority === 'medium'   ? "text-primary" : "text-muted-foreground"
                        )}>
                          <span className={cn("w-1.5 h-1.5 rounded-full", PRIORITY_DOTS[ev.priority])} />
                          {ev.priority}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <p className="text-sm text-foreground">{ev.date}</p>
                        {ev.status === 'overdue' && <p className="text-[10px] text-critical">Overdue</p>}
                      </td>
                      <td className="px-3 py-3 text-sm text-foreground">{ev.duration}h</td>
                      <td className="px-3 py-3 text-sm text-foreground">{ev.technician.split(' ')[0]}</td>
                      <td className="px-3 py-3 text-sm text-foreground">${ev.estimatedCost.toLocaleString()}</td>
                      <td className="px-3 py-3">
                        {ev.aiRecommended
                          ? <BrainCircuit className="w-4 h-4 text-primary" />
                          : <span className="text-muted-foreground text-xs">—</span>}
                      </td>
                      <td className="px-3 py-3">
                        <span className={cn("text-[10px] px-2 py-0.5 rounded-full border font-medium capitalize",
                          ev.status === 'overdue'     ? "text-critical bg-critical/10 border-critical/30" :
                          ev.status === 'in-progress' ? "text-primary bg-primary/10 border-primary/30" :
                          ev.status === 'completed'   ? "text-success bg-success/10 border-success/30" :
                                                        "text-muted-foreground bg-muted border-border"
                        )}>
                          {ev.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* ── Timeline / Gantt View ─────────────────────── */}
        <TabsContent value="gantt" className="mt-4 space-y-4">
          <div className="card-elevated p-5">
            <h3 className="text-base font-semibold text-foreground mb-5">30-Day Maintenance Timeline</h3>
            {/* Technician swim-lanes */}
            {['Rajesh Kumar','Priya Sharma','Amit Patel','Suresh Nair','Rahul Singh'].map(tech => {
              const techEvents = upcomingEvents.filter(e => e.technician === tech);
              if (techEvents.length === 0) return null;
              return (
                <div key={tech} className="mb-5">
                  <div className="flex items-center gap-2 mb-2">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium text-foreground">{tech}</span>
                    <Badge variant="outline" className="text-[10px]">{techEvents.length} tasks</Badge>
                  </div>
                  <div className="relative h-10 bg-muted/40 rounded-lg overflow-hidden border border-border">
                    {techEvents.map((ev, i) => {
                      const evDate = new Date(ev.date + 'T00:00:00');
                      const daysFromNow = Math.floor((evDate.getTime() - today.getTime()) / 86_400_000);
                      const left = clampPct((daysFromNow / 30) * 100);
                      const width = Math.max(3, (ev.duration / 24) * 100 / 30);
                      return (
                        <div
                          key={ev.id}
                          title={`${ev.assetName} – ${ev.type}`}
                          className={cn(
                            "absolute top-1 h-8 rounded flex items-center px-1.5 text-[9px] font-semibold text-white overflow-hidden cursor-pointer",
                            ev.priority === 'critical' ? "bg-critical" :
                            ev.priority === 'high'     ? "bg-warning" :
                            ev.aiRecommended          ? "bg-primary" : "bg-success"
                          )}
                          style={{ left: `${left}%`, width: `${Math.min(width, 100 - left)}%` }}
                        >
                          <span className="truncate">{ev.assetName.split(' ').slice(0,2).join(' ')}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
            {/* Day ruler */}
            <div className="relative h-5 mt-2">
              {Array.from({ length: 5 }, (_, i) => {
                const d = new Date(today);
                d.setDate(d.getDate() + i * 7);
                return (
                  <span
                    key={i}
                    className="absolute text-[10px] text-muted-foreground"
                    style={{ left: `${(i / 4) * 100}%`, transform: 'translateX(-50%)' }}
                  >
                    {d.toLocaleDateString('en-US', { month:'short', day:'numeric' })}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Workload by technician */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="card-elevated p-5">
              <h3 className="text-sm font-semibold text-foreground mb-4">Technician Workload</h3>
              <div className="space-y-3">
                {['Rajesh Kumar','Priya Sharma','Amit Patel','Suresh Nair','Rahul Singh','Vikram Mehta'].map(tech => {
                  const count = schedule.filter(e => e.technician === tech).length;
                  const hours = schedule.filter(e => e.technician === tech).reduce((s,e) => s + e.duration, 0);
                  const pct   = Math.min(Math.round(count / schedule.length * 100 * 3), 100);
                  return (
                    <div key={tech}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-foreground font-medium">{tech}</span>
                        <span className="text-muted-foreground">{count} tasks · {hours}h</span>
                      </div>
                      <Progress value={pct} className={cn("h-1.5", pct > 80 ? "[&>div]:bg-critical" : pct > 60 ? "[&>div]:bg-warning" : "[&>div]:bg-primary")} />
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card-elevated p-5">
              <h3 className="text-sm font-semibold text-foreground mb-4">Cost Breakdown</h3>
              <div className="space-y-3">
                {[
                  { label: 'Corrective', count: schedule.filter(e => e.type === 'corrective').length, cost: schedule.filter(e => e.type === 'corrective').reduce((s,e) => s + e.estimatedCost, 0), color: 'bg-critical' },
                  { label: 'Predictive (AI)', count: schedule.filter(e => e.type === 'predictive').length, cost: schedule.filter(e => e.type === 'predictive').reduce((s,e) => s + e.estimatedCost, 0), color: 'bg-primary' },
                  { label: 'Preventive', count: schedule.filter(e => e.type === 'preventive').length, cost: schedule.filter(e => e.type === 'preventive').reduce((s,e) => s + e.estimatedCost, 0), color: 'bg-success' },
                  { label: 'Inspection', count: schedule.filter(e => e.type === 'inspection').length, cost: schedule.filter(e => e.type === 'inspection').reduce((s,e) => s + e.estimatedCost, 0), color: 'bg-muted-foreground' },
                ].map(row => (
                  <div key={row.label} className="flex items-center gap-3">
                    <span className={cn("w-2.5 h-2.5 rounded-full flex-shrink-0", row.color)} />
                    <div className="flex-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-foreground">{row.label}</span>
                        <span className="text-muted-foreground">{row.count} · ${row.cost.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="flex justify-between pt-2 border-t border-border text-sm font-semibold">
                  <span className="text-foreground">Total</span>
                  <span className="text-foreground">${totalCost.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function clampPct(v: number) { return Math.max(0, Math.min(90, v)); }
