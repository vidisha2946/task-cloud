"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  FolderKanban,
  ListTodo,
  Plus,
  ArrowRight,
  TrendingUp,
  Sparkles,
  Calendar,
  Target,
  Star,
} from "lucide-react";
import { TaskLoader } from "@/components/ui/cute-loader";
import { formatDistanceToNow, format } from "date-fns";

interface DashboardStats {
  totalTasks: number;
  pendingCount: number;
  inProgressCount: number;
  completedCount: number;
  overdueCount: number;
  projectCount: number;
}

interface RecentTask {
  TaskID: number;
  Title: string;
  Status: string;
  Priority: string;
  DueDate: string | null;
  users: { UserName: string } | null;
  tasklists: { projects: { ProjectName: string } | null } | null;
}

interface RecentActivity {
  HistoryID: number;
  ChangeType: string;
  ChangeTime: string;
  users: { UserName: string } | null;
  tasks: { Title: string } | null;
}

interface PersonalTask {
  TaskID: number;
  Title: string;
  Status: string;
  Priority: string;
  DueDate: string | null;
  category: { CategoryName: string; Color: string | null } | null;
}

interface PersonalStats {
  totalTasks: number;
  pendingCount: number;
  inProgressCount: number;
  completedCount: number;
  overdueCount: number;
  projectCount: number;
  upcomingTasks: PersonalTask[];
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [personalStats, setPersonalStats] = useState<PersonalStats | null>(null);
  const [recentTasks, setRecentTasks] = useState<RecentTask[]>([]);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [personalTasks, setPersonalTasks] = useState<PersonalTask[]>([]);
  const [loading, setLoading] = useState(true);

  const isPersonalUse = user?.role === "PersonalUse";

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        if (isPersonalUse) {
          // Fetch personal dashboard data
          const [tasksRes, statsRes] = await Promise.all([
            fetch("/api/personal-tasks?limit=5"),
            fetch("/api/personal-tasks/stats"),
          ]);

          if (tasksRes.ok) {
            const tasksData = await tasksRes.json();
            setPersonalTasks(tasksData.tasks || tasksData);
          }

          if (statsRes.ok) {
            const statsData = await statsRes.json();
            setPersonalStats(statsData);
          }
        } else {
          // Fetch regular dashboard data
          const response = await fetch("/api/dashboard");
          if (response.ok) {
            const data = await response.json();
            setStats(data.stats);
            setRecentTasks(data.recentTasks);
            setRecentActivity(data.recentActivity);
          }
        }
      } catch (error) {
        console.error("Failed to fetch dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboard();
    }
  }, [user, isPersonalUse]);

  const getPriorityVariant = (priority: string) => {
    switch (priority) {
      case "High":
        return "destructive";
      case "Medium":
        return "warning";
      case "Low":
        return "secondary";
      default:
        return "outline";
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "Completed":
        return "success";
      case "InProgress":
        return "default";
      case "Pending":
        return "secondary";
      default:
        return "outline";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <TaskLoader text="Loading your dashboard" />
      </div>
    );
  }

  // Personal Use Dashboard
  if (isPersonalUse) {
    const displayStats = personalStats || { totalTasks: 0, pendingCount: 0, inProgressCount: 0, completedCount: 0, overdueCount: 0, projectCount: 0 };

    return (
      <div className="space-y-8">
        {/* Welcome Header - Personal Use */}
        <div className="relative overflow-hidden rounded-xl sm:rounded-2xl bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 p-5 sm:p-8 border border-border/50">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-secondary/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
          <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium text-primary">Personal Space</span>
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                Welcome back, {user?.userName}
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground max-w-md">
                Your personal productivity hub. Organize your life, achieve your goals!
              </p>
            </div>
            <div className="flex gap-3">
              <Link href="/personal-tasks">
                <Button size="lg" className="shadow-lg gap-2">
                  <Plus className="h-5 w-5" />
                  New Task
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Personal Stats Cards */}
        <div className="grid gap-4 sm:gap-6 grid-cols-2 lg:grid-cols-4">
          <Card className="relative overflow-hidden group border-border hover:border-primary/50 transition-colors">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">My Tasks</CardTitle>
              <div className="h-10 w-10 rounded-xl bg-primary/20 flex items-center justify-center">
                <ListTodo className="h-5 w-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl sm:text-3xl font-bold text-primary">{displayStats.totalTasks}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Total personal tasks
              </p>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden group border-blue-100 hover:border-blue-200 transition-colors">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">In Progress</CardTitle>
              <div className="h-10 w-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                <Clock className="h-5 w-5 text-blue-800 dark:text-blue-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl sm:text-3xl font-bold text-blue-800 dark:text-blue-400">{displayStats.inProgressCount}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Tasks you&apos;re working on
              </p>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden group border-emerald-100 hover:border-emerald-200 transition-colors">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Completed</CardTitle>
              <div className="h-10 w-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-emerald-800 dark:text-emerald-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl sm:text-3xl font-bold text-emerald-800 dark:text-emerald-400">{displayStats.completedCount}</div>
              <div className="flex items-center gap-1 mt-1">
                <TrendingUp className="h-3 w-3 text-emerald-700 dark:text-emerald-500" />
                <p className="text-xs text-emerald-800 dark:text-emerald-400">Great progress!</p>
              </div>
            </CardContent>
          </Card>

          <Card className="relative overflow-hidden group border-orange-100 hover:border-orange-200 transition-colors">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Due Soon</CardTitle>
              <div className="h-10 w-10 rounded-xl bg-orange-500/20 flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-orange-800 dark:text-orange-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl sm:text-3xl font-bold text-orange-800 dark:text-orange-400">{displayStats.overdueCount}</div>
              <p className="text-xs text-muted-foreground mt-1">Needs attention</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
          {/* Quick Tasks */}
          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-primary" />
                  Quick Tasks
                </CardTitle>
                <CardDescription>Your personal to-do list</CardDescription>
              </div>
              <Link href="/personal-tasks">
                <Button variant="ghost" size="sm" className="gap-2 text-primary hover:text-primary hover:bg-muted">
                  View all
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[320px] pr-4">
                {personalTasks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="h-16 w-16 rounded-2xl bg-purple-100 flex items-center justify-center mb-4">
                      <ListTodo className="h-8 w-8 text-primary" />
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">No tasks yet</p>
                    <Link href="/personal-tasks">
                      <Button size="sm" className="gap-2">
                        <Plus className="h-4 w-4" />
                        Create your first task
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {personalTasks.map((task) => (
                      <div
                        key={task.TaskID}
                        className="flex items-center justify-between p-4 rounded-xl border border-border bg-card/50 hover:bg-muted/50 transition-colors"
                      >
                        <div className="space-y-1 min-w-0 flex-1">
                          <p className="font-medium text-sm truncate">{task.Title}</p>
                          <div className="flex items-center gap-2">
                            {task.category && (
                              <span
                                className="text-xs px-2 py-0.5 rounded-full"
                                style={{
                                  backgroundColor: task.category.Color ? `${task.category.Color}20` : '#e5e7eb',
                                  color: task.category.Color || '#6b7280'
                                }}
                              >
                                {task.category.CategoryName}
                              </span>
                            )}
                            {task.DueDate && (
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {format(new Date(task.DueDate), "MMM d")}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                          <Badge variant={getPriorityVariant(task.Priority) as "destructive" | "warning" | "secondary" | "outline"}>
                            {task.Priority}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Calendar Preview / Upcoming */}
          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  Upcoming
                </CardTitle>
                <CardDescription>Your schedule at a glance</CardDescription>
              </div>
              <Link href="/calendar">
                <Button variant="ghost" size="sm" className="gap-2 text-primary hover:text-primary hover:bg-muted">
                  Open Calendar
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[320px] pr-4">
                {personalTasks.filter(t => t.DueDate).length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
                      <Calendar className="h-8 w-8 text-primary" />
                    </div>
                    <p className="text-sm text-muted-foreground">No upcoming deadlines</p>
                    <p className="text-xs text-muted-foreground mt-1">Add due dates to your tasks to see them here</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {personalTasks
                      .filter(t => t.DueDate)
                      .sort((a, b) => new Date(a.DueDate!).getTime() - new Date(b.DueDate!).getTime())
                      .slice(0, 5)
                      .map((task) => (
                        <div
                          key={task.TaskID}
                          className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card/50"
                        >
                          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex flex-col items-center justify-center text-white flex-shrink-0">
                            <span className="text-xs font-medium">{format(new Date(task.DueDate!), "MMM")}</span>
                            <span className="text-lg font-bold leading-none">{format(new Date(task.DueDate!), "d")}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{task.Title}</p>
                            <p className="text-xs text-muted-foreground">
                              {formatDistanceToNow(new Date(task.DueDate!), { addSuffix: true })}
                            </p>
                          </div>
                          <Badge variant={getPriorityVariant(task.Priority) as "destructive" | "warning" | "secondary" | "outline"}>
                            {task.Priority}
                          </Badge>
                        </div>
                      ))}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions for Personal Use */}
        <Card className="relative overflow-hidden border-border">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-secondary/5 to-accent/5" />
          <CardHeader className="relative">
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Quick Actions
            </CardTitle>
            <CardDescription>
              Manage your personal productivity
            </CardDescription>
          </CardHeader>
          <CardContent className="relative">
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/categories">
                <Button variant="outline" className="gap-2 shadow-lg border-border hover:bg-muted hover:border-primary/50">
                  <Target className="h-4 w-4 text-primary" />
                  Categories
                </Button>
              </Link>
              <Link href="/calendar">
                <Button variant="outline" className="gap-2 shadow-lg border-border hover:bg-muted hover:border-primary/50">
                  <Calendar className="h-4 w-4 text-primary" />
                  Calendar
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="relative overflow-hidden rounded-xl sm:rounded-2xl bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 p-5 sm:p-8 border border-border/50">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-secondary/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
        <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <span className="text-sm font-medium text-primary">Dashboard</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
              Welcome back, {user?.userName}
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground max-w-md">
              Here&apos;s an overview of your tasks and projects. Stay productive!
            </p>
          </div>
          {user?.role === "Manager" && (
            <Link href="/projects">
              <Button size="lg" className="shadow-pastel gap-2">
                <Plus className="h-5 w-5" />
                New Project
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:gap-6 grid-cols-2 lg:grid-cols-4">
        <Card className="relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-pastel-purple/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Tasks</CardTitle>
            <div className="h-10 w-10 rounded-xl bg-pastel-purple/30 flex items-center justify-center">
              <ListTodo className="h-5 w-5 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl sm:text-3xl font-bold">{stats?.totalTasks || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Across all projects
            </p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-pastel-blue/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">In Progress</CardTitle>
            <div className="h-10 w-10 rounded-xl bg-pastel-blue/30 flex items-center justify-center">
              <Clock className="h-5 w-5 text-blue-800 dark:text-blue-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl sm:text-3xl font-bold text-blue-800 dark:text-blue-400">{stats?.inProgressCount || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Currently being worked on
            </p>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-pastel-green/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completed</CardTitle>
            <div className="h-10 w-10 rounded-xl bg-pastel-green/30 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5 text-emerald-800 dark:text-emerald-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl sm:text-3xl font-bold text-emerald-800 dark:text-emerald-400">{stats?.completedCount || 0}</div>
            <div className="flex items-center gap-1 mt-1">
              <TrendingUp className="h-3 w-3 text-emerald-700 dark:text-emerald-500" />
              <p className="text-xs text-emerald-800 dark:text-emerald-400">Tasks done</p>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-pastel-orange/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Overdue</CardTitle>
            <div className="h-10 w-10 rounded-xl bg-pastel-orange/30 flex items-center justify-center">
              <AlertCircle className="h-5 w-5 text-destructive" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl sm:text-3xl font-bold text-destructive">
              {stats?.overdueCount || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Needs attention</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        {/* Recent Tasks */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div className="space-y-1">
              <CardTitle>Recent Tasks</CardTitle>
              <CardDescription>Your latest assigned tasks</CardDescription>
            </div>
            <Link href="/my-tasks">
              <Button variant="ghost" size="sm" className="gap-2 text-primary hover:text-primary">
                View all
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[320px] pr-4">
              {recentTasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
                    <ListTodo className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">No tasks yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentTasks.map((task) => (
                    <div
                      key={task.TaskID}
                      className="flex items-center justify-between p-4 rounded-xl border bg-card/50 hover:bg-muted/50 transition-colors"
                    >
                      <div className="space-y-1 min-w-0 flex-1">
                        <p className="font-medium text-sm truncate">{task.Title}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {task.tasklists?.projects?.ProjectName || "No project"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                        <Badge variant={getPriorityVariant(task.Priority) as "destructive" | "warning" | "secondary" | "outline"}>
                          {task.Priority}
                        </Badge>
                        <Badge variant={getStatusVariant(task.Status) as "success" | "default" | "secondary" | "outline"}>
                          {task.Status === "In Progress" ? "In Progress" : task.Status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div className="space-y-1">
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest updates on tasks</CardDescription>
            </div>
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <FolderKanban className="h-5 w-5 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[320px] pr-4">
              {recentActivity.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
                    <FolderKanban className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">No activity yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentActivity.map((activity) => (
                    <div
                      key={activity.HistoryID}
                      className="flex items-start gap-4 p-4 rounded-xl border bg-card/50"
                    >
                      <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-semibold text-primary">
                          {activity.users?.UserName?.charAt(0).toUpperCase() || "?"}
                        </span>
                      </div>
                      <div className="flex-1 space-y-1 min-w-0">
                        <p className="text-sm">
                          <span className="font-medium">{activity.users?.UserName || "Unknown"}</span>{" "}
                          <span className="text-muted-foreground">{activity.ChangeType.toLowerCase()}</span>
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {activity.tasks?.Title || "Unknown task"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(activity.ChangeTime), {
                            addSuffix: true,
                          })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats for Manager */}
      {user?.role === "Manager" && (
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-secondary/5 to-accent/5" />
          <CardHeader className="relative">
            <CardTitle>Project Overview</CardTitle>
            <CardDescription>
              You have {stats?.projectCount || 0} active projects
            </CardDescription>
          </CardHeader>
          <CardContent className="relative">
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/projects">
                <Button variant="outline" className="gap-2 shadow-pastel">
                  <FolderKanban className="h-4 w-4" />
                  View Projects
                </Button>
              </Link>
              <Link href="/reports">
                <Button variant="outline" className="gap-2 shadow-pastel">
                  View Reports
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
