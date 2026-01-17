"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/components/auth-provider";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import {
  Search,
  Loader2,
  Calendar,
  MessageSquare,
  Clock,
  User,
  FolderKanban,
  CheckCircle2,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import Link from "next/link";

interface Task {
  TaskID: number;
  Title: string;
  Description: string | null;
  Priority: string;
  Status: string;
  DueDate: string | null;
  CreatedAt: string;
  users: { UserID: number; UserName: string } | null;
  tasklists: { projects: { ProjectID: number; ProjectName: string } | null } | null;
  _count?: { taskcomments: number };
}

interface Comment {
  CommentID: number;
  CommentText: string;
  CreatedAt: string;
  users: { UserID: number; UserName: string } | null;
}

interface HistoryItem {
  HistoryID: number;
  ChangeType: string;
  ChangeTime: string;
  users: { UserName: string } | null;
}

interface TaskDetails {
  TaskID: number;
  Title: string;
  Description: string | null;
  Priority: string;
  Status: string;
  DueDate: string | null;
  users: { UserID: number; UserName: string } | null;
  tasklists: { projects: { ProjectID: number; ProjectName: string } | null } | null;
  taskcomments: Comment[];
  taskhistory: HistoryItem[];
}

export default function MyTasksPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [selectedTask, setSelectedTask] = useState<TaskDetails | null>(null);
  const [isTaskSheetOpen, setIsTaskSheetOpen] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchTasks = useCallback(async () => {
    try {
      const params = new URLSearchParams({ myTasks: "true" });
      if (statusFilter !== "all") params.append("status", statusFilter);
      if (priorityFilter !== "all") params.append("priority", priorityFilter);
      if (searchQuery) params.append("search", searchQuery);

      const response = await fetch(`/api/tasks?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      }
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter, searchQuery]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const fetchTaskDetails = async (taskId: number) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`);
      if (response.ok) {
        const data = await response.json();
        setSelectedTask(data);
        setIsTaskSheetOpen(true);
      }
    } catch (error) {
      console.error("Failed to fetch task details:", error);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask || !newComment.trim()) return;

    setSubmittingComment(true);
    try {
      const response = await fetch(`/api/tasks/${selectedTask.TaskID}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ commentText: newComment }),
      });

      if (response.ok) {
        setNewComment("");
        fetchTaskDetails(selectedTask.TaskID);
      }
    } catch (error) {
      console.error("Failed to add comment:", error);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleUpdateStatus = async (newStatus: string) => {
    if (!selectedTask) return;

    setUpdatingStatus(true);
    try {
      await fetch(`/api/tasks/${selectedTask.TaskID}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      fetchTaskDetails(selectedTask.TaskID);
      fetchTasks();
    } catch (error) {
      console.error("Failed to update status:", error);
    } finally {
      setUpdatingStatus(false);
    }
  };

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
      case "In Progress":
        return "default";
      case "Pending":
        return "secondary";
      default:
        return "outline";
    }
  };

  const isOverdue = (dueDate: string | null, status: string) => {
    if (!dueDate || status === "Completed") return false;
    return new Date(dueDate) < new Date();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Tasks</h1>
        <p className="text-muted-foreground">
          View and manage your assigned tasks
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="Pending">Pending</SelectItem>
            <SelectItem value="In Progress">In Progress</SelectItem>
            <SelectItem value="Completed">Completed</SelectItem>
          </SelectContent>
        </Select>
        <Select value={priorityFilter} onValueChange={setPriorityFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priority</SelectItem>
            <SelectItem value="High">High</SelectItem>
            <SelectItem value="Medium">Medium</SelectItem>
            <SelectItem value="Low">Low</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tasks List */}
      {tasks.length === 0 ? (
        <Card className="p-12">
          <div className="text-center">
            <CheckCircle2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">No tasks found</h3>
            <p className="text-muted-foreground">
              {searchQuery || statusFilter !== "all" || priorityFilter !== "all"
                ? "Try adjusting your filters"
                : "You don't have any assigned tasks yet"}
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {tasks.map((task) => (
            <Card
              key={task.TaskID}
              className={`cursor-pointer hover:shadow-md transition-shadow ${
                isOverdue(task.DueDate, task.Status) ? "border-red-500" : ""
              }`}
              onClick={() => fetchTaskDetails(task.TaskID)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium truncate">{task.Title}</h3>
                      {isOverdue(task.DueDate, task.Status) && (
                        <Badge variant="destructive" className="text-xs">
                          Overdue
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <Link
                        href={`/projects/${task.tasklists?.projects?.ProjectID || ""}`}
                        className="flex items-center gap-1 hover:text-primary"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <FolderKanban className="h-4 w-4" />
                        {task.tasklists?.projects?.ProjectName || "No project"}
                      </Link>
                      {task.DueDate && (
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {format(new Date(task.DueDate), "MMM d, yyyy")}
                        </div>
                      )}
                      {task._count?.taskcomments !== undefined &&
                        task._count.taskcomments > 0 && (
                          <div className="flex items-center gap-1">
                            <MessageSquare className="h-4 w-4" />
                            {task._count.taskcomments}
                          </div>
                        )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={getPriorityVariant(task.Priority) as "destructive" | "warning" | "secondary" | "outline"}>
                      {task.Priority}
                    </Badge>
                    <Badge variant={getStatusVariant(task.Status) as "success" | "default" | "secondary" | "outline"}>
                      {task.Status}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Task Detail Sheet */}
      <Sheet open={isTaskSheetOpen} onOpenChange={setIsTaskSheetOpen}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          {selectedTask && (
            <>
              <SheetHeader>
                <SheetTitle className="text-xl">{selectedTask.Title}</SheetTitle>
                <SheetDescription>
                  <Link
                    href={`/projects/${selectedTask.tasklists?.projects?.ProjectID || ""}`}
                    className="hover:text-primary"
                  >
                    {selectedTask.tasklists?.projects?.ProjectName || "No project"}
                  </Link>
                </SheetDescription>
              </SheetHeader>

              <div className="mt-6 space-y-6">
                {/* Quick Status Update */}
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Update Status</h4>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant={selectedTask.Status === "Pending" ? "default" : "outline"}
                      onClick={() => handleUpdateStatus("Pending")}
                      disabled={updatingStatus}
                    >
                      Pending
                    </Button>
                    <Button
                      size="sm"
                      variant={selectedTask.Status === "In Progress" ? "default" : "outline"}
                      onClick={() => handleUpdateStatus("In Progress")}
                      disabled={updatingStatus}
                    >
                      In Progress
                    </Button>
                    <Button
                      size="sm"
                      variant={selectedTask.Status === "Completed" ? "default" : "outline"}
                      onClick={() => handleUpdateStatus("Completed")}
                      disabled={updatingStatus}
                    >
                      Completed
                    </Button>
                  </div>
                </div>

                <Separator />

                {/* Task Info */}
                <div className="space-y-4">
                  {selectedTask.Description && (
                    <div>
                      <h4 className="text-sm font-medium mb-2">Description</h4>
                      <p className="text-sm text-muted-foreground">
                        {selectedTask.Description}
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-medium mb-2">Priority</h4>
                      <Badge
                        variant={getPriorityVariant(selectedTask.Priority) as "destructive" | "warning" | "secondary" | "outline"}
                      >
                        {selectedTask.Priority}
                      </Badge>
                    </div>
                    {selectedTask.DueDate && (
                      <div>
                        <h4 className="text-sm font-medium mb-2">Due Date</h4>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          {format(new Date(selectedTask.DueDate), "MMMM d, yyyy")}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <Separator />

                {/* Comments */}
                <div className="space-y-4">
                  <h4 className="text-sm font-medium">
                    Comments ({selectedTask.taskcomments?.length || 0})
                  </h4>

                  <form onSubmit={handleAddComment} className="flex gap-2">
                    <Input
                      placeholder="Add a comment..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                    />
                    <Button type="submit" disabled={submittingComment}>
                      {submittingComment ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        "Post"
                      )}
                    </Button>
                  </form>

                  <ScrollArea className="h-[200px]">
                    {!selectedTask.taskcomments || selectedTask.taskcomments.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        No comments yet
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {selectedTask.taskcomments.map((comment) => (
                          <div key={comment.CommentID} className="flex gap-3">
                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                              <span className="text-xs font-medium text-primary">
                                {comment.users?.UserName?.charAt(0).toUpperCase() || "?"}
                              </span>
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium">
                                  {comment.users?.UserName || "Unknown"}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {formatDistanceToNow(new Date(comment.CreatedAt), {
                                    addSuffix: true,
                                  })}
                                </span>
                              </div>
                              <p className="text-sm text-muted-foreground mt-1">
                                {comment.CommentText}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </div>

                <Separator />

                {/* History */}
                <div className="space-y-4">
                  <h4 className="text-sm font-medium">History</h4>
                  <ScrollArea className="h-[150px]">
                    {!selectedTask.taskhistory || selectedTask.taskhistory.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        No history yet
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {selectedTask.taskhistory.map((item) => (
                          <div key={item.HistoryID} className="flex items-start gap-3">
                            <Clock className="h-4 w-4 text-muted-foreground mt-0.5" />
                            <div className="flex-1">
                              <p className="text-sm">
                                <span className="font-medium">
                                  {item.users?.UserName || "Unknown"}
                                </span>{" "}
                                {item.ChangeType.toLowerCase()}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {formatDistanceToNow(new Date(item.ChangeTime), {
                                  addSuffix: true,
                                })}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
