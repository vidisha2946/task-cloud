"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/auth-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Loader2,
  CheckCircle2,
  Circle,
  Clock,
  Star,
  X,
  Tag,
  FileText,
  StickyNote,
  AlertCircle,
  ListTodo,
  Filter,
  FolderKanban,
  User,
  Layers,
} from "lucide-react";

// ── Types ──────────────────────────────────────────────────────────────────

interface PersonalTask {
  TaskID: number;
  Title: string;
  Description: string | null;
  Notes: string | null;
  Priority: "Low" | "Medium" | "High" | "Urgent";
  Status: "Pending" | "In_Progress" | "Completed" | "Archived";
  DueDate: string | null;
  CreatedAt: string;
  category: { CategoryID: number; CategoryName: string; Color: string | null } | null;
}

interface ProjectTask {
  id: number;
  title: string;
  description: string | null;
  priority: string;
  status: string;
  dueDate: string | null;
  assignee: { id: number; userName: string } | null;
  taskList: { project: { id: number; projectName: string } | null } | null;
}

// Unified shape used in the calendar
interface CalendarEvent {
  id: string;               // "p-123" or "t-456"
  title: string;
  description: string | null;
  notes: string | null;
  priority: string;
  status: string;
  dueDate: string | null;
  createdAt: string | null;
  type: "personal" | "project";
  // personal extra
  category: string | null;
  categoryColor: string | null;
  // project extra
  projectName: string | null;
  assignee: string | null;
}

// ── Configs ────────────────────────────────────────────────────────────────

const priorityConfig: Record<string, { color: string; dot: string }> = {
  Low:    { color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300", dot: "bg-emerald-500" },
  Medium: { color: "bg-blue-100 text-blue-900 dark:bg-blue-900/40 dark:text-blue-200",           dot: "bg-blue-500" },
  High:   { color: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",   dot: "bg-orange-500" },
  Urgent: { color: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",               dot: "bg-red-500" },
};

const statusConfig: Record<string, { icon: React.ElementType; color: string; label: string; bg: string }> = {
  Pending:     { icon: Circle,        color: "text-muted-foreground", label: "Pending",     bg: "bg-muted" },
  "In Progress":{ icon: Clock,        color: "text-blue-500",         label: "In Progress", bg: "bg-blue-100 dark:bg-blue-900/40" },
  In_Progress: { icon: Clock,         color: "text-blue-500",         label: "In Progress", bg: "bg-blue-100 dark:bg-blue-900/40" },
  Completed:   { icon: CheckCircle2,  color: "text-emerald-500",      label: "Completed",   bg: "bg-emerald-100 dark:bg-emerald-900/40" },
  Archived:    { icon: CheckCircle2,  color: "text-muted-foreground", label: "Archived",    bg: "bg-muted" },
};

const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const dayNames   = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

// ── Helpers ────────────────────────────────────────────────────────────────

const getDateStr = (d: string) => d.split("T")[0];

const isOverdue = (event: CalendarEvent) => {
  if (!event.dueDate) return false;
  if (event.status === "Completed" || event.status === "Archived") return false;
  const today = new Date();
  return new Date(event.dueDate) < new Date(today.getFullYear(), today.getMonth(), today.getDate());
};

const fmt = (dateStr: string | null) => {
  if (!dateStr) return "No date set";
  return new Date(dateStr).toLocaleDateString("en-US", { weekday: "short", month: "long", day: "numeric", year: "numeric" });
};

// ── Component ──────────────────────────────────────────────────────────────

export default function CalendarPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay]   = useState<number | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [typeFilter, setTypeFilter]     = useState<"all" | "personal" | "project">("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const today = new Date();

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [pRes, tRes] = await Promise.all([
        fetch("/api/personal-tasks"),
        fetch("/api/tasks?myTasks=true"),
      ]);

      const unified: CalendarEvent[] = [];

      if (pRes.ok) {
        const pData = await pRes.json();
        const personal: PersonalTask[] = pData.tasks || [];
        personal.forEach((t) => {
          unified.push({
            id: `p-${t.TaskID}`,
            title: t.Title,
            description: t.Description,
            notes: t.Notes,
            priority: t.Priority,
            status: t.Status,
            dueDate: t.DueDate,
            createdAt: t.CreatedAt,
            type: "personal",
            category: t.category?.CategoryName ?? null,
            categoryColor: t.category?.Color ?? null,
            projectName: null,
            assignee: null,
          });
        });
      }

      if (tRes.ok) {
        const tData: ProjectTask[] = await tRes.json();
        tData.forEach((t) => {
          if (!t.dueDate) return; // only show project tasks that have a due date on the calendar
          unified.push({
            id: `t-${t.id}`,
            title: t.title,
            description: t.description,
            notes: null,
            priority: t.priority,
            status: t.status,
            dueDate: t.dueDate,
            createdAt: null,
            type: "project",
            category: null,
            categoryColor: null,
            projectName: t.taskList?.project?.projectName ?? null,
            assignee: t.assignee?.userName ?? null,
          });
        });
      }

      setEvents(unified);
    } catch (e) {
      console.error("Failed to fetch calendar data:", e);
    } finally {
      setLoading(false);
    }
  };

  // ── Calendar math ─────────────────────────────────────────────────────

  const getDaysInMonth = (d: Date) => ({
    daysInMonth: new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(),
    startingDay: new Date(d.getFullYear(), d.getMonth(), 1).getDay(),
  });

  const getEventsForDay = (day: number) => {
    const ds = new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toISOString().split("T")[0];
    return events.filter((e) => e.dueDate && getDateStr(e.dueDate) === ds);
  };

  const { daysInMonth, startingDay } = getDaysInMonth(currentDate);
  const isCurrentMonth = today.getMonth() === currentDate.getMonth() && today.getFullYear() === currentDate.getFullYear();

  // ── Filtered all-events list ───────────────────────────────────────────

  const allFiltered = events.filter((e) => {
    if (typeFilter !== "all" && e.type !== typeFilter) return false;
    if (statusFilter === "all") return true;
    return e.status === statusFilter || (statusFilter === "In_Progress" && e.status === "In Progress");
  });

  const selectedDayEvents = selectedDay ? getEventsForDay(selectedDay) : [];

  const statusLabel = (s: string) => statusConfig[s]?.label ?? s;

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-purple-500/10 to-violet-500/10 p-6 border border-primary/20">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="relative space-y-1">
          <div className="flex items-center gap-2">
            <Star className="h-5 w-5 text-primary" />
            <span className="text-sm font-medium text-primary">All Tasks</span>
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-violet-600 bg-clip-text text-transparent">
            Calendar
          </h1>
          <p className="text-muted-foreground text-sm">
            All your personal &amp; project tasks plotted by due date from the database
          </p>
        </div>
      </div>

      <div className="grid xl:grid-cols-3 gap-6">
        {/* ── LEFT: Calendar ── */}
        <div className="xl:col-span-2 space-y-4">
          <Card className="border-primary/20">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl text-primary">
                  {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="icon" onClick={() => { setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)); setSelectedDay(null); }} className="border-primary/20 hover:bg-primary/5 h-8 w-8">
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => { setCurrentDate(new Date()); setSelectedDay(today.getDate()); }} className="border-primary/20 hover:bg-primary/5 text-primary text-xs px-3">
                    Today
                  </Button>
                  <Button variant="outline" size="icon" onClick={() => { setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)); setSelectedDay(null); }} className="border-primary/20 hover:bg-primary/5 h-8 w-8">
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              {/* Legend */}
              <div className="flex items-center gap-4 text-xs text-muted-foreground mt-1">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-primary/60" />Personal</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500/70" />Project</span>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
              ) : (
                <div className="grid grid-cols-7 gap-1">
                  {dayNames.map((d) => (
                    <div key={d} className="text-center text-xs font-semibold text-muted-foreground py-2 uppercase tracking-wide">{d}</div>
                  ))}
                  {Array.from({ length: startingDay }).map((_, i) => <div key={`e-${i}`} className="aspect-square" />)}
                  {Array.from({ length: daysInMonth }).map((_, idx) => {
                    const day = idx + 1;
                    const dayEvts = getEventsForDay(day);
                    const personal = dayEvts.filter((e) => e.type === "personal");
                    const project  = dayEvts.filter((e) => e.type === "project");
                    const isToday   = isCurrentMonth && today.getDate() === day;
                    const isSelected = selectedDay === day;

                    return (
                      <button
                        key={day}
                        onClick={() => { setSelectedDay(isSelected ? null : day); setSelectedEvent(null); }}
                        className={`aspect-square p-1 rounded-xl border-2 transition-all duration-200 text-left cursor-pointer hover:scale-[1.03] hover:shadow-md
                          ${isSelected ? "bg-primary/15 border-primary shadow-md" :
                            isToday   ? "bg-primary/8 border-primary/50" :
                            dayEvts.length > 0 ? "border-primary/20 hover:bg-primary/5 hover:border-primary/40" :
                            "border-transparent hover:bg-muted/60 hover:border-border"}`}
                      >
                        <div className={`text-xs font-bold mb-0.5 w-5 h-5 flex items-center justify-center rounded-full
                          ${isToday ? "bg-primary text-primary-foreground" : isSelected ? "text-primary" : "text-foreground"}`}>
                          {day}
                        </div>
                        <div className="space-y-0.5">
                          {/* Personal tasks — purple dots */}
                          {personal.slice(0, 1).map((e) => (
                            <div key={e.id} className="text-[10px] truncate px-1 py-0.5 rounded bg-primary/15 text-primary font-medium">{e.title}</div>
                          ))}
                          {/* Project tasks — amber dots */}
                          {project.slice(0, 1).map((e) => (
                            <div key={e.id} className="text-[10px] truncate px-1 py-0.5 rounded bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 font-medium">{e.title}</div>
                          ))}
                          {dayEvts.length > 2 && (
                            <div className="text-[10px] text-primary font-semibold px-1">+{dayEvts.length - 2}</div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* ── Selected Day Panel ── */}
          {selectedDay && (
            <Card className="border-primary/30 animate-fade-in-up">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <CalendarIcon className="h-4 w-4 text-primary" />
                    {monthNames[currentDate.getMonth()]} {selectedDay}, {currentDate.getFullYear()}
                    <Badge variant="secondary">{selectedDayEvents.length} task{selectedDayEvents.length !== 1 ? "s" : ""}</Badge>
                  </CardTitle>
                  <button onClick={() => { setSelectedDay(null); setSelectedEvent(null); }} className="rounded-lg p-1 hover:bg-muted transition-colors">
                    <X className="h-4 w-4 text-muted-foreground" />
                  </button>
                </div>
              </CardHeader>
              <CardContent>
                {selectedDayEvents.length === 0 ? (
                  <div className="text-center py-6 text-muted-foreground">
                    <CalendarIcon className="h-8 w-8 mx-auto mb-2 opacity-40" />
                    <p className="text-sm">No tasks due on this day</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedDayEvents.map((e) => {
                      const StatusIcon = statusConfig[e.status]?.icon ?? Circle;
                      const isActive = selectedEvent?.id === e.id;
                      return (
                        <button key={e.id} onClick={() => setSelectedEvent(isActive ? null : e)}
                          className={`w-full text-left p-3 rounded-xl border-2 transition-all duration-200 hover:shadow-md
                            ${isActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/30 hover:bg-muted/40"}`}>
                          <div className="flex items-center gap-3">
                            <StatusIcon className={`h-4 w-4 flex-shrink-0 ${statusConfig[e.status]?.color ?? ""}`} />
                            <span className={`flex-1 font-medium text-sm ${e.status === "Completed" ? "line-through text-muted-foreground" : "text-foreground"}`}>{e.title}</span>
                            {/* Type badge */}
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold flex-shrink-0 ${e.type === "personal" ? "bg-primary/15 text-primary" : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"}`}>
                              {e.type === "personal" ? "Personal" : "Project"}
                            </span>
                            {isOverdue(e) && <AlertCircle className="h-3.5 w-3.5 text-destructive flex-shrink-0" />}
                            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold flex-shrink-0 ${(priorityConfig[e.priority] ?? priorityConfig.Medium).color}`}>{e.priority}</span>
                          </div>
                          {e.description && <p className="text-xs text-muted-foreground mt-1.5 ml-7 line-clamp-1">{e.description}</p>}
                          {e.projectName && <p className="text-xs text-amber-600 dark:text-amber-400 mt-1 ml-7 flex items-center gap-1"><FolderKanban className="h-3 w-3" />{e.projectName}</p>}
                        </button>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* ── RIGHT: Detail Panel OR All-Tasks List ── */}
        <div className="space-y-4">
          {selectedEvent ? (
            /* ── Full Detail Panel ── */
            <Card className="border-primary/30 animate-fade-in-up">
              <CardHeader className="pb-3 bg-gradient-to-br from-primary/5 to-purple-500/5 rounded-t-xl">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      <p className="text-xs text-primary font-bold uppercase tracking-wider">Task Details</p>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${selectedEvent.type === "personal" ? "bg-primary/15 text-primary" : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"}`}>
                        {selectedEvent.type === "personal" ? "Personal" : "Project"}
                      </span>
                    </div>
                    <h3 className={`font-bold text-base leading-tight ${selectedEvent.status === "Completed" ? "line-through text-muted-foreground" : "text-foreground"}`}>
                      {selectedEvent.title}
                    </h3>
                  </div>
                  <button onClick={() => setSelectedEvent(null)} className="rounded-lg p-1.5 hover:bg-muted transition-colors flex-shrink-0">
                    <X className="h-4 w-4 text-muted-foreground" />
                  </button>
                </div>
                {/* Status + Priority */}
                <div className="flex items-center gap-2 flex-wrap mt-2">
                  {(() => {
                    const cfg = statusConfig[selectedEvent.status] ?? statusConfig.Pending;
                    const Icon = cfg.icon;
                    return (
                      <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-semibold ${cfg.bg} ${cfg.color}`}>
                        <Icon className="h-3 w-3" />{cfg.label}
                      </span>
                    );
                  })()}
                  <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${(priorityConfig[selectedEvent.priority] ?? priorityConfig.Medium).color}`}>
                    <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1.5 ${(priorityConfig[selectedEvent.priority] ?? priorityConfig.Medium).dot}`} />
                    {selectedEvent.priority} Priority
                  </span>
                  {isOverdue(selectedEvent) && (
                    <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-semibold bg-destructive/10 text-destructive">
                      <AlertCircle className="h-3 w-3" />Overdue
                    </span>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-4 pt-4">
                {/* Due Date */}
                <div className="flex items-start gap-3">
                  <div className="p-1.5 rounded-lg bg-primary/10 flex-shrink-0">
                    <CalendarIcon className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-0.5">Due Date</p>
                    <p className={`text-sm font-semibold ${isOverdue(selectedEvent) ? "text-destructive" : "text-foreground"}`}>{fmt(selectedEvent.dueDate)}</p>
                  </div>
                </div>

                {/* Created At */}
                {selectedEvent.createdAt && (
                  <div className="flex items-start gap-3">
                    <div className="p-1.5 rounded-lg bg-muted flex-shrink-0">
                      <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-0.5">Created</p>
                      <p className="text-sm font-medium text-foreground">{fmt(selectedEvent.createdAt)}</p>
                    </div>
                  </div>
                )}

                {/* Project (project tasks) */}
                {selectedEvent.projectName && (
                  <div className="flex items-start gap-3">
                    <div className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-900/40 flex-shrink-0">
                      <FolderKanban className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-0.5">Project</p>
                      <p className="text-sm font-semibold text-foreground">{selectedEvent.projectName}</p>
                    </div>
                  </div>
                )}

                {/* Assignee */}
                {selectedEvent.assignee && (
                  <div className="flex items-start gap-3">
                    <div className="p-1.5 rounded-lg bg-secondary/30 flex-shrink-0">
                      <User className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-0.5">Assigned To</p>
                      <p className="text-sm font-semibold text-foreground">{selectedEvent.assignee}</p>
                    </div>
                  </div>
                )}

                {/* Category (personal tasks) */}
                {selectedEvent.category && (
                  <div className="flex items-start gap-3">
                    <div className="p-1.5 rounded-lg bg-secondary/30 flex-shrink-0">
                      <Tag className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-0.5">Category</p>
                      <Badge variant="secondary" className="text-xs font-semibold">{selectedEvent.category}</Badge>
                    </div>
                  </div>
                )}

                {/* Description */}
                {selectedEvent.description && (
                  <div className="flex items-start gap-3">
                    <div className="p-1.5 rounded-lg bg-accent/30 flex-shrink-0 mt-0.5">
                      <FileText className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-1">Description</p>
                      <p className="text-sm text-foreground leading-relaxed">{selectedEvent.description}</p>
                    </div>
                  </div>
                )}

                {/* Notes (personal only) */}
                {selectedEvent.notes && (
                  <div className="flex items-start gap-3">
                    <div className="p-1.5 rounded-lg bg-warning/10 flex-shrink-0 mt-0.5">
                      <StickyNote className="h-3.5 w-3.5 text-warning" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-1">Notes</p>
                      <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{selectedEvent.notes}</p>
                    </div>
                  </div>
                )}

                {!selectedEvent.description && !selectedEvent.notes && !selectedEvent.category && !selectedEvent.projectName && (
                  <p className="text-xs text-muted-foreground text-center py-2 italic">No additional details stored in the database.</p>
                )}
              </CardContent>
            </Card>
          ) : (
            /* ── All Tasks List ── */
            <Card className="border-primary/20">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <ListTodo className="h-4 w-4 text-primary" />
                  All Tasks
                  <Badge variant="secondary">{allFiltered.length}</Badge>
                </CardTitle>

                {/* Type filter */}
                <div className="flex items-center gap-1.5 flex-wrap mt-2">
                  <Layers className="h-3 w-3 text-muted-foreground" />
                  {(["all","personal","project"] as const).map((t) => (
                    <button key={t} onClick={() => setTypeFilter(t)}
                      className={`text-[11px] px-2.5 py-1 rounded-full font-semibold transition-all border
                        ${typeFilter === t ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"}`}>
                      {t === "all" ? "All" : t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                  ))}
                </div>

                {/* Status filter */}
                <div className="flex items-center gap-1.5 flex-wrap mt-1.5">
                  <Filter className="h-3 w-3 text-muted-foreground" />
                  {["all","Pending","In_Progress","Completed"].map((s) => (
                    <button key={s} onClick={() => setStatusFilter(s)}
                      className={`text-[11px] px-2.5 py-1 rounded-full font-semibold transition-all border
                        ${statusFilter === s ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"}`}>
                      {s === "all" ? "All" : s === "In_Progress" ? "In Progress" : s}
                    </button>
                  ))}
                </div>
              </CardHeader>

              <CardContent className="p-0">
                {loading ? (
                  <div className="flex items-center justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
                ) : allFiltered.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground px-4">
                    <ListTodo className="h-10 w-10 mx-auto mb-3 opacity-40" />
                    <p className="text-sm">No tasks found</p>
                  </div>
                ) : (
                  <ScrollArea className="h-[480px]">
                    <div className="p-3 space-y-2">
                      {allFiltered.map((e) => {
                        const StatusIcon = statusConfig[e.status]?.icon ?? Circle;
                        return (
                          <button key={e.id} onClick={() => setSelectedEvent(e)}
                            className="w-full text-left p-3 rounded-xl border-2 border-border hover:border-primary/30 hover:bg-muted/40 hover:shadow-sm transition-all duration-200 group">
                            <div className="flex items-center gap-2.5">
                              <StatusIcon className={`h-4 w-4 flex-shrink-0 ${statusConfig[e.status]?.color ?? ""}`} />
                              <span className={`flex-1 font-medium text-sm truncate group-hover:text-primary transition-colors ${e.status === "Completed" ? "line-through text-muted-foreground" : "text-foreground"}`}>
                                {e.title}
                              </span>
                              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold flex-shrink-0 ${e.type === "personal" ? "bg-primary/15 text-primary" : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"}`}>
                                {e.type === "personal" ? "P" : "T"}
                              </span>
                              {isOverdue(e) && <AlertCircle className="h-3.5 w-3.5 text-destructive flex-shrink-0" />}
                              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold flex-shrink-0 ${(priorityConfig[e.priority] ?? priorityConfig.Medium).color}`}>
                                {e.priority}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 mt-1.5 ml-6">
                              {e.dueDate && (
                                <span className={`text-[11px] ${isOverdue(e) ? "text-destructive font-semibold" : "text-muted-foreground"}`}>
                                  📅 {new Date(e.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                                </span>
                              )}
                              {e.projectName && <span className="text-[11px] text-amber-600 dark:text-amber-400">📁 {e.projectName}</span>}
                              {e.category && <span className="text-[11px] text-muted-foreground">🏷 {e.category}</span>}
                              {e.assignee && <span className="text-[11px] text-muted-foreground">👤 {e.assignee}</span>}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
