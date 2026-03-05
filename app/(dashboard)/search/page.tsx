"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search as SearchIcon, Calendar, FolderKanban, User, Filter, X, Loader2 } from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import { CloudLoader } from "@/components/ui/cute-loader";

interface Task {
  id: number;
  title: string;
  description: string | null;
  priority: string;
  status: string;
  dueDate: string | null;
  assignee: { id: number; userName: string } | null;
  taskList: { project: { id: number; projectName: string } } | null;
}

interface UserOption {
  id: number;
  userName: string;
  role: string;
}

export default function SearchPage() {
  const searchParams = useSearchParams();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<UserOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [assigneeFilter, setAssigneeFilter] = useState<string>("all");

  const fetchUsers = useCallback(async () => {
    try {
      // Fetch only employees (not managers) for the assignee filter
      const response = await fetch("/api/users?employeesOnly=true");
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (error) {
      console.error("Failed to fetch users:", error);
    }
  }, []);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append("search", searchQuery);
      if (statusFilter !== "all") params.append("status", statusFilter);
      if (priorityFilter !== "all") params.append("priority", priorityFilter);
      if (assigneeFilter !== "all") params.append("assignedTo", assigneeFilter);

      const response = await fetch(`/api/tasks?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      }
    } catch (error) {
      console.error("Failed to search tasks:", error);
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  }, [searchQuery, statusFilter, priorityFilter, assigneeFilter]);

  // Auto-search with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTasks();
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchTasks]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setPriorityFilter("all");
    setAssigneeFilter("all");
  };

  const hasActiveFilters = searchQuery || statusFilter !== "all" || priorityFilter !== "all" || assigneeFilter !== "all";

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
      case "In_Progress":
      case "InProgress":
        return "default";
      case "Pending":
        return "secondary";
      default:
        return "outline";
    }
  };

  const formatStatus = (status: string) => {
    return status.replace(/_/g, " ").replace("InProgress", "In Progress");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
          Search Tasks
        </h1>
        <p className="text-muted-foreground">
          Search and filter tasks across all projects - results update as you type
        </p>
      </div>

      {/* Search and Filters */}
      <Card className="p-6 shadow-lg border-2 border-primary/10">
        <div className="space-y-4">
          <div className="relative">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-primary" />
            <Input
              placeholder="Start typing to search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-12 text-lg border-2 focus:border-primary transition-colors"
            />
            {loading && (
              <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 animate-spin text-primary" />
            )}
          </div>

          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Filter className="h-4 w-4" />
              <span>Filters:</span>
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px] border-2 hover:border-primary/50 transition-colors">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="In_Progress">In Progress</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-[160px] border-2 hover:border-primary/50 transition-colors">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priority</SelectItem>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
              </SelectContent>
            </Select>

            <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
              <SelectTrigger className="w-[180px] border-2 hover:border-primary/50 transition-colors">
                <SelectValue placeholder="Employee" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Employees</SelectItem>
                {users.map((u) => (
                  <SelectItem key={u.id} value={String(u.id)}>
                    {u.userName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="text-muted-foreground hover:text-destructive"
              >
                <X className="h-4 w-4 mr-1" />
                Clear all
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Results */}
      {initialLoading ? (
        <div className="flex items-center justify-center h-[40vh]">
          <CloudLoader text="Loading tasks" />
        </div>
      ) : tasks.length === 0 ? (
        <Card className="p-12 border-dashed border-2">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
              <SearchIcon className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-lg font-medium">No tasks found</h3>
            <p className="text-muted-foreground mt-2">
              {hasActiveFilters
                ? "Try adjusting your search or filters"
                : "No tasks available yet"}
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Found <span className="font-semibold text-foreground">{tasks.length}</span> task{tasks.length !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {tasks.map((task) => (
              <Link key={task.id} href={task.taskList?.project?.id ? `/projects/${task.taskList.project.id}` : "#"}>
                <Card className="h-full cursor-pointer hover:shadow-xl hover:scale-[1.02] transition-all duration-200 border-2 hover:border-primary/30 overflow-hidden group">
                  <div className={`h-1 w-full ${
                    task.priority === "High" ? "bg-red-500" :
                    task.priority === "Medium" ? "bg-amber-500" : "bg-emerald-500"
                  }`} />
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-base line-clamp-2 group-hover:text-primary transition-colors">
                        {task.title}
                      </h3>
                    </div>

                    {task.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {task.description}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2">
                      <Badge variant={getPriorityVariant(task.priority) as "destructive" | "warning" | "secondary" | "outline"}>
                        {task.priority}
                      </Badge>
                      <Badge variant={getStatusVariant(task.status) as "success" | "default" | "secondary" | "outline"}>
                        {formatStatus(task.status)}
                      </Badge>
                    </div>

                    <div className="pt-2 border-t space-y-2">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <FolderKanban className="h-3.5 w-3.5" />
                        <span className="truncate">{task.taskList?.project?.projectName || "No Project"}</span>
                      </div>

                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        {task.dueDate && (
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            {format(new Date(task.dueDate), "MMM d, yyyy")}
                          </div>
                        )}
                        {task.assignee && (
                          <div className="flex items-center gap-1">
                            <User className="h-3.5 w-3.5" />
                            {task.assignee.userName}
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
