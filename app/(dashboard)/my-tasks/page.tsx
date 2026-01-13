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
  id: number;
  title: string;
  description: string | null;
  priority: string;
  status: string;
  dueDate: string | null;
  createdAt: string;
  assignee: { id: number; userName: string } | null;
  taskList: { project: { id: number; projectName: string } };
  _count?: { comments: number };
}

interface Comment {
  id: number;
  commentText: string;
  createdAt: string;
  user: { id: number; userName: string };
}

interface HistoryItem {
  id: number;
  changeType: string;
  oldValue: string | null;
  newValue: string | null;
  changeTime: string;
  user: { userName: string };
}

interface TaskDetails extends Task {
  comments: Comment[];
  history: HistoryItem[];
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
      const response = await fetch(`/api/tasks/${selectedTask.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ commentText: newComment }),
      });

      if (response.ok) {
        setNewComment("");
        fetchTaskDetails(selectedTask.id);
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
      await fetch(`/api/tasks/${selectedTask.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      fetchTaskDetails(selectedTask.id);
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
      case "InProgress":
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
            <SelectItem value="InProgress">In Progress</SelectItem>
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
              key={task.id}
              className={`cursor-pointer hover:shadow-md transition-shadow ${
                isOverdue(task.dueDate, task.status) ? "border-red-500" : ""
              }`}
              onClick={() => fetchTaskDetails(task.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium truncate">{task.title}</h3>
                      {isOverdue(task.dueDate, task.status) && (
                        <Badge variant="destructive" className="text-xs">
                          Overdue
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <Link
                        href={`/projects/${task.taskList.project.id}`}
                        className="flex items-center gap-1 hover:text-primary"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <FolderKanban className="h-4 w-4" />
                        {task.taskList.project.projectName}
                      </Link>
                      {task.dueDate && (
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {format(new Date(task.dueDate), "MMM d, yyyy")}
                        </div>
                      )}
                      {task._count?.comments !== undefined &&
                        task._count.comments > 0 && (
                          <div className="flex items-center gap-1">
                            <MessageSquare className="h-4 w-4" />
                            {task._count.comments}
                          </div>
                        )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={getPriorityVariant(task.priority) as "destructive" | "warning" | "secondary" | "outline"}>
                      {task.priority}
                    </Badge>
                    <Badge variant={getStatusVariant(task.status) as "success" | "default" | "secondary" | "outline"}>
                      {task.status === "InProgress" ? "In Progress" : task.status}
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
                <SheetTitle className="text-xl">{selectedTask.title}</SheetTitle>
                <SheetDescription>
                  <Link
                    href={`/projects/${selectedTask.taskList.project.id}`}
                    className="hover:text-primary"
                  >
                    {selectedTask.taskList.project.projectName}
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
                      variant={selectedTask.status === "Pending" ? "default" : "outline"}
                      onClick={() => handleUpdateStatus("Pending")}
                      disabled={updatingStatus}
                    >
                      Pending
                    </Button>
                    <Button
                      size="sm"
                      variant={selectedTask.status === "InProgress" ? "default" : "outline"}
                      onClick={() => handleUpdateStatus("InProgress")}
                      disabled={updatingStatus}
                    >
                      In Progress
                    </Button>
                    <Button
                      size="sm"
                      variant={selectedTask.status === "Completed" ? "default" : "outline"}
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
                  {selectedTask.description && (
                    <div>
                      <h4 className="text-sm font-medium mb-2">Description</h4>
                      <p className="text-sm text-muted-foreground">
                        {selectedTask.description}
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-medium mb-2">Priority</h4>
                      <Badge
                        variant={getPriorityVariant(selectedTask.priority) as "destructive" | "warning" | "secondary" | "outline"}
                      >
                        {selectedTask.priority}
                      </Badge>
                    </div>
                    {selectedTask.dueDate && (
                      <div>
                        <h4 className="text-sm font-medium mb-2">Due Date</h4>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          {format(new Date(selectedTask.dueDate), "MMMM d, yyyy")}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <Separator />

                {/* Comments */}
                <div className="space-y-4">
                  <h4 className="text-sm font-medium">
                    Comments ({selectedTask.comments.length})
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
                    {selectedTask.comments.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        No comments yet
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {selectedTask.comments.map((comment) => (
                          <div key={comment.id} className="flex gap-3">
                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                              <span className="text-xs font-medium text-primary">
                                {comment.user.userName.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium">
                                  {comment.user.userName}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {formatDistanceToNow(new Date(comment.createdAt), {
                                    addSuffix: true,
                                  })}
                                </span>
                              </div>
                              <p className="text-sm text-muted-foreground mt-1">
                                {comment.commentText}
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
                    {selectedTask.history.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        No history yet
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {selectedTask.history.map((item) => (
                          <div key={item.id} className="flex items-start gap-3">
                            <Clock className="h-4 w-4 text-muted-foreground mt-0.5" />
                            <div className="flex-1">
                              <p className="text-sm">
                                <span className="font-medium">
                                  {item.user.userName}
                                </span>{" "}
                                {item.changeType.toLowerCase()}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {formatDistanceToNow(new Date(item.changeTime), {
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
