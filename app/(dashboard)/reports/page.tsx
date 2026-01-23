"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/components/auth-provider";
import { ProtectedRoute } from "@/components/protected-route";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  BarChart3,
  Users,
  FolderKanban,
  ListTodo,
  AlertCircle,
} from "lucide-react";

interface TasksByStatus {
  status: string;
  count: number;
}

interface TasksByPriority {
  priority: string;
  count: number;
}

interface WorkloadData {
  userName: string;
  totalTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  completedTasks: number;
}

interface ProjectProgress {
  projectName: string;
  totalTasks: number;
  completedTasks: number;
  progress: number;
}

interface Summary {
  totalTasks: number;
  totalProjects: number;
  totalUsers: number;
  overdueTasks: number;
}

interface ReportsData {
  tasksByStatus: TasksByStatus[];
  tasksByPriority: TasksByPriority[];
  workloadData: WorkloadData[];
  projectProgress: ProjectProgress[];
  summary: Summary;
}

function ReportsContent() {
  const { user } = useAuth();
  const [data, setData] = useState<ReportsData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchReports = useCallback(async () => {
    try {
      const response = await fetch("/api/reports");
      if (response.ok) {
        const result = await response.json();
        setData(result);
      }
    } catch (error) {
      console.error("Failed to fetch reports:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  if (user?.role !== "Manager") {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <p className="text-muted-foreground">
          You don&apos;t have permission to access this page.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <p className="text-muted-foreground">Failed to load reports</p>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Completed":
        return "bg-emerald-500";
      case "InProgress":
        return "bg-blue-500";
      case "Pending":
        return "bg-slate-400";
      default:
        return "bg-gray-400";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "High":
        return "bg-red-500";
      case "Medium":
        return "bg-amber-500";
      case "Low":
        return "bg-emerald-500";
      default:
        return "bg-gray-400";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Reports & Analytics</h1>
        <p className="text-muted-foreground">
          Monitor team workload and project progress
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
            <ListTodo className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.summary.totalTasks}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
            <FolderKanban className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.summary.totalProjects}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.summary.totalUsers}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Tasks</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">
              {data.summary.overdueTasks}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Task Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Task Status Distribution</CardTitle>
            <CardDescription>Overview of tasks by status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.tasksByStatus.map((item) => {
                const total = data.summary.totalTasks;
                const percentage = total > 0 ? Math.round((item.count / total) * 100) : 0;
                return (
                  <div key={item.status} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${getStatusColor(item.status)}`} />
                        <span className="text-sm font-medium">
                          {item.status === "InProgress" ? "In Progress" : item.status}
                        </span>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {item.count} ({percentage}%)
                      </span>
                    </div>
                    <Progress value={percentage} className="h-2" />
                  </div>
                );
              })}
              {data.tasksByStatus.length === 0 && (
                <p className="text-center text-muted-foreground py-4">No data available</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Task Priority Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Task Priority Distribution</CardTitle>
            <CardDescription>Overview of tasks by priority</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.tasksByPriority.map((item) => {
                const total = data.summary.totalTasks;
                const percentage = total > 0 ? Math.round((item.count / total) * 100) : 0;
                return (
                  <div key={item.priority} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${getPriorityColor(item.priority)}`} />
                        <span className="text-sm font-medium">{item.priority}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {item.count} ({percentage}%)
                      </span>
                    </div>
                    <Progress value={percentage} className="h-2" />
                  </div>
                );
              })}
              {data.tasksByPriority.length === 0 && (
                <p className="text-center text-muted-foreground py-4">No data available</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Team Workload */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Team Workload Distribution
          </CardTitle>
          <CardDescription>Tasks assigned to each team member</CardDescription>
        </CardHeader>
        <CardContent>
          {data.workloadData.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No workload data available
            </p>
          ) : (
            <div className="space-y-6">
              {data.workloadData.map((user) => (
                <div key={user.userName} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{user.userName}</span>
                    <span className="text-sm text-muted-foreground">
                      {user.totalTasks} tasks
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant="secondary" className="text-xs">
                      Pending: {user.pendingTasks}
                    </Badge>
                    <Badge variant="default" className="text-xs">
                      In Progress: {user.inProgressTasks}
                    </Badge>
                    <Badge variant="success" className="text-xs">
                      Completed: {user.completedTasks}
                    </Badge>
                  </div>
                  <div className="flex h-2 rounded-full overflow-hidden bg-muted">
                    {user.totalTasks > 0 && (
                      <>
                        <div
                          className="bg-gray-400"
                          style={{
                            width: `${(user.pendingTasks / user.totalTasks) * 100}%`,
                          }}
                        />
                        <div
                          className="bg-blue-500"
                          style={{
                            width: `${(user.inProgressTasks / user.totalTasks) * 100}%`,
                          }}
                        />
                        <div
                          className="bg-emerald-500"
                          style={{
                            width: `${(user.completedTasks / user.totalTasks) * 100}%`,
                          }}
                        />
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Project Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Project Progress</CardTitle>
          <CardDescription>Completion status of each project</CardDescription>
        </CardHeader>
        <CardContent>
          {data.projectProgress.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No projects available
            </p>
          ) : (
            <div className="space-y-6">
              {data.projectProgress.map((project) => (
                <div key={project.projectName} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{project.projectName}</span>
                    <span className="text-sm text-muted-foreground">
                      {project.completedTasks}/{project.totalTasks} tasks ({project.progress}%)
                    </span>
                  </div>
                  <Progress value={project.progress} className="h-2" />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function ReportsPage() {
  return (
    <ProtectedRoute requiredRole="Manager">
      <ReportsContent />
    </ProtectedRoute>
  );
}
