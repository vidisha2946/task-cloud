"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "@hello-pangea/dnd";
import {
  ArrowLeft,
  Plus,
  Loader2,
  Calendar,
  MessageSquare,
  Clock,
  User,
  Trash2,
  Edit,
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
  _count?: { taskcomments: number };
}

interface TaskList {
  ListID: number;
  ListName: string;
  tasks: Task[];
}

interface Project {
  ProjectID: number;
  ProjectName: string;
  Description: string | null;
  users: { UserName: string; Email: string } | null;
  CreatedAt: string;
  tasklists: TaskList[];
}

interface UserOption {
  id: number;
  userName: string;
  email: string;
  role: string;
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
  users: { UserID: number; UserName: string; Email: string } | null;
  taskcomments: Comment[];
  taskhistory: HistoryItem[];
  tasklists: { projects: { ProjectID: number; ProjectName: string } | null } | null;
}

const listNameToStatus: Record<string, string> = {
  "To Do": "Pending",
  "In Progress": "In Progress",
  Done: "Completed",
};

export default function ProjectDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [users, setUsers] = useState<UserOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [selectedTask, setSelectedTask] = useState<TaskDetails | null>(null);
  const [isTaskSheetOpen, setIsTaskSheetOpen] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    priority: "Medium",
    dueDate: "",
    listId: 0,
    assigneeIds: [] as number[],
  });

  const isManager = user?.role === "Manager";

  const fetchProject = useCallback(async () => {
    try {
      const response = await fetch(`/api/projects/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setProject(data);
        if (data.tasklists && data.tasklists[0]) {
          setNewTask((prev) => ({ ...prev, listId: data.tasklists[0].ListID }));
        }
      } else {
        router.push("/projects");
      }
    } catch (error) {
      console.error("Failed to fetch project:", error);
    } finally {
      setLoading(false);
    }
  }, [params.id, router]);

  const fetchUsers = useCallback(async () => {
    try {
      const response = await fetch("/api/users");
      if (response.ok) {
        const data = await response.json();
        setUsers(data.filter((u: UserOption) => u.role === "Employee"));
      }
    } catch (error) {
      console.error("Failed to fetch users:", error);
    }
  }, []);

  useEffect(() => {
    fetchProject();
    fetchUsers();
  }, [fetchProject, fetchUsers]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTask),
      });

      if (response.ok) {
        setNewTask({
          title: "",
          description: "",
          priority: "Medium",
          dueDate: "",
          listId: project?.tasklists[0]?.ListID || 0,
          assigneeIds: [],
        });
        setIsTaskDialogOpen(false);
        fetchProject();
      }
    } catch (error) {
      console.error("Failed to create task:", error);
    } finally {
      setCreating(false);
    }
  };

  const handleDragEnd = async (result: DropResult) => {
    if (!result.destination || !project) return;

    const sourceListId = parseInt(result.source.droppableId);
    const destListId = parseInt(result.destination.droppableId);
    const taskId = parseInt(result.draggableId);

    if (sourceListId === destListId) return;

    // Find the destination list name to determine status
    const destList = project.tasklists.find((list) => list.ListID === destListId);
    if (!destList) return;

    const newStatus = listNameToStatus[destList.ListName] || "Pending";

    // Optimistic update
    setProject((prev) => {
      if (!prev) return prev;

      const updatedLists = prev.tasklists.map((list) => {
        if (list.ListID === sourceListId) {
          return {
            ...list,
            tasks: list.tasks.filter((t) => t.TaskID !== taskId),
          };
        }
        if (list.ListID === destListId) {
          const task = prev.tasklists
            .find((l) => l.ListID === sourceListId)
            ?.tasks.find((t) => t.TaskID === taskId);
          if (task) {
            return {
              ...list,
              tasks: [...list.tasks, { ...task, Status: newStatus }],
            };
          }
        }
        return list;
      });

      return { ...prev, tasklists: updatedLists };
    });

    // Update on server
    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listId: destListId, status: newStatus }),
      });
    } catch (error) {
      console.error("Failed to update task:", error);
      fetchProject(); // Revert on error
    }
  };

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

  const handleDeleteTask = async (taskId: number) => {
    if (!confirm("Are you sure you want to delete this task?")) return;

    try {
      await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
      setIsTaskSheetOpen(false);
      setSelectedTask(null);
      fetchProject();
    } catch (error) {
      console.error("Failed to delete task:", error);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "High":
        return "bg-red-500";
      case "Medium":
        return "bg-yellow-500";
      case "Low":
        return "bg-green-500";
      default:
        return "bg-gray-500";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!project) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/projects">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">{project.ProjectName}</h1>
            <p className="text-muted-foreground">
              {project.Description || "No description"}
            </p>
          </div>
        </div>
        <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Task
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <form onSubmit={handleCreateTask}>
              <DialogHeader>
                <DialogTitle>Create New Task</DialogTitle>
                <DialogDescription>
                  Add a new task to this project
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    placeholder="Enter task title"
                    value={newTask.title}
                    onChange={(e) =>
                      setNewTask({ ...newTask, title: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Enter task description"
                    value={newTask.description}
                    onChange={(e) =>
                      setNewTask({ ...newTask, description: e.target.value })
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="priority">Priority</Label>
                    <Select
                      value={newTask.priority}
                      onValueChange={(value) =>
                        setNewTask({ ...newTask, priority: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Low">Low</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="High">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="list">List</Label>
                    <Select
                      value={String(newTask.listId)}
                      onValueChange={(value) =>
                        setNewTask({ ...newTask, listId: parseInt(value) })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {project.tasklists.map((list) => (
                          <SelectItem key={list.ListID} value={String(list.ListID)}>
                            {list.ListName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dueDate">Due Date</Label>
                  <Input
                    id="dueDate"
                    type="date"
                    value={newTask.dueDate}
                    onChange={(e) =>
                      setNewTask({ ...newTask, dueDate: e.target.value })
                    }
                  />
                </div>
                {isManager && users.length > 0 && (
                  <div className="space-y-2">
                    <Label htmlFor="assignee">Assign To</Label>
                    <Select
                      value={String(newTask.assigneeIds[0] || "")}
                      onValueChange={(value) =>
                        setNewTask({
                          ...newTask,
                          assigneeIds: value ? [parseInt(value)] : [],
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select assignee" />
                      </SelectTrigger>
                      <SelectContent>
                        {users.map((u) => (
                          <SelectItem key={u.id} value={String(u.id)}>
                            {u.userName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsTaskDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={creating}>
                  {creating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Task
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Kanban Board */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {project.tasklists.map((list) => (
            <div key={list.ListID} className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-lg">{list.ListName}</h3>
                <Badge variant="secondary">{list.tasks.length}</Badge>
              </div>
              <Droppable droppableId={String(list.ListID)}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`min-h-[500px] p-2 rounded-lg transition-colors ${
                      snapshot.isDraggingOver
                        ? "bg-primary/10"
                        : "bg-muted/50"
                    }`}
                  >
                    {list.tasks.map((task, index) => (
                      <Draggable
                        key={task.TaskID}
                        draggableId={String(task.TaskID)}
                        index={index}
                      >
                        {(provided, snapshot) => (
                          <Card
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={`mb-3 cursor-pointer hover:shadow-md transition-shadow ${
                              snapshot.isDragging ? "shadow-lg" : ""
                            }`}
                            onClick={() => fetchTaskDetails(task.TaskID)}
                          >
                            <CardContent className="p-4 space-y-3">
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="font-medium text-sm line-clamp-2">
                                  {task.Title}
                                </h4>
                                <div
                                  className={`w-2 h-2 rounded-full shrink-0 ${getPriorityColor(
                                    task.Priority
                                  )}`}
                                />
                              </div>
                              {task.Description && (
                                <p className="text-xs text-muted-foreground line-clamp-2">
                                  {task.Description}
                                </p>
                              )}
                              <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <div className="flex items-center gap-2">
                                  {task.users && (
                                    <div className="flex items-center gap-1">
                                      <User className="h-3 w-3" />
                                      <span>{task.users.UserName}</span>
                                    </div>
                                  )}
                                </div>
                                <div className="flex items-center gap-2">
                                  {task.DueDate && (
                                    <div className="flex items-center gap-1">
                                      <Calendar className="h-3 w-3" />
                                      <span>
                                        {format(new Date(task.DueDate), "MMM d")}
                                      </span>
                                    </div>
                                  )}
                                  {task._count?.taskcomments !== undefined &&
                                    task._count.taskcomments > 0 && (
                                      <div className="flex items-center gap-1">
                                        <MessageSquare className="h-3 w-3" />
                                        <span>{task._count.taskcomments}</span>
                                      </div>
                                    )}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>

      {/* Task Detail Sheet */}
      <Sheet open={isTaskSheetOpen} onOpenChange={setIsTaskSheetOpen}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          {selectedTask && (
            <>
              <SheetHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <SheetTitle className="text-xl">
                      {selectedTask.Title}
                    </SheetTitle>
                    <SheetDescription>
                      {selectedTask.tasklists?.projects?.ProjectName || "No project"}
                    </SheetDescription>
                  </div>
                  {isManager && (
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteTask(selectedTask.TaskID)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  )}
                </div>
              </SheetHeader>

              <div className="mt-6 space-y-6">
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
                        variant={
                          selectedTask.Priority === "High"
                            ? "destructive"
                            : selectedTask.Priority === "Medium"
                            ? "warning"
                            : "secondary"
                        }
                      >
                        {selectedTask.Priority}
                      </Badge>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium mb-2">Status</h4>
                      <Badge>
                        {selectedTask.Status}
                      </Badge>
                    </div>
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

                  {selectedTask.users && (
                    <div>
                      <h4 className="text-sm font-medium mb-2">Assignee</h4>
                      <div className="flex items-center gap-2 text-sm">
                        <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-xs font-medium text-primary">
                            {selectedTask.users.UserName.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        {selectedTask.users.UserName}
                      </div>
                    </div>
                  )}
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
                  <ScrollArea className="h-[200px]">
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
