"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/components/auth-provider";
import { ProtectedRoute } from "@/components/protected-route";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Search,
  Users as UsersIcon,
  Mail,
  Calendar,
  Shield,
  UserCircle,
  Crown,
  ListTodo,
  CheckCircle2,
  Clock,
  AlertCircle,
  FolderKanban,
} from "lucide-react";
import { CuteLoader } from "@/components/ui/cute-loader";
import { format, formatDistanceToNow } from "date-fns";

interface User {
  id: number;
  userName: string;
  email: string;
  role: string;
  createdAt: string;
}

interface UserTask {
  id: number;
  title: string;
  description: string | null;
  priority: string;
  status: string;
  dueDate: string | null;
  projectName: string | null;
}

interface UserDetails {
  id: number;
  userName: string;
  email: string;
  role: string;
  createdAt: string;
  stats: {
    totalTasks: number;
    pendingTasks: number;
    inProgressTasks: number;
    completedTasks: number;
  };
  tasks: UserTask[];
  projects: { id: number; name: string; taskCount: number }[];
}

function UsersContent() {
  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<UserDetails | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      const response = await fetch("/api/users");
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (error) {
      console.error("Failed to fetch users:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchUserDetails = async (userId: number) => {
    setLoadingDetails(true);
    try {
      const response = await fetch(`/api/users/${userId}`);
      if (response.ok) {
        const data = await response.json();
        setSelectedUser(data);
        setIsSheetOpen(true);
      }
    } catch (error) {
      console.error("Failed to fetch user details:", error);
    } finally {
      setLoadingDetails(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = users.filter(
    (u) =>
      u.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (user?.role !== "Manager") {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-destructive/10 flex items-center justify-center">
            <Shield className="h-8 w-8 text-destructive" />
          </div>
          <p className="text-muted-foreground">
            You don&apos;t have permission to access this page.
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <CuteLoader size="lg" text="Loading users" />
      </div>
    );
  }

  const getRoleColor = (role: string) => {
    return role === "Manager"
      ? "bg-gradient-to-r from-amber-500 to-orange-500"
      : "bg-gradient-to-r from-blue-500 to-cyan-500";
  };

  const getAvatarGradient = (role: string) => {
    return role === "Manager"
      ? "bg-gradient-to-br from-amber-400 to-orange-500"
      : "bg-gradient-to-br from-blue-400 to-cyan-500";
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "High": return "text-red-500 bg-red-500/10";
      case "Medium": return "text-yellow-500 bg-yellow-500/10";
      case "Low": return "text-green-500 bg-green-500/10";
      default: return "text-gray-500 bg-gray-500/10";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Completed": return "text-green-500 bg-green-500/10";
      case "In_Progress": return "text-blue-500 bg-blue-500/10";
      case "Pending": return "text-gray-500 bg-gray-500/10";
      default: return "text-gray-500 bg-gray-500/10";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
          User Management
        </h1>
        <p className="text-muted-foreground">
          View and manage all users in the system - Click on a user to see details
        </p>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-primary" />
        <Input
          placeholder="Search users by name or email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-12 h-12 border-2 focus:border-primary transition-colors"
        />
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="relative overflow-hidden border-2 hover:border-primary/30 transition-colors">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-bl-full" />
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center">
                <UsersIcon className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Users</p>
                <p className="text-3xl font-bold">{users.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-2 hover:border-amber-500/30 transition-colors">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-bl-full" />
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
                <Crown className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Managers</p>
                <p className="text-3xl font-bold">
                  {users.filter((u) => u.role === "Manager").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-2 hover:border-blue-500/30 transition-colors">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-bl-full" />
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                <UserCircle className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Employees</p>
                <p className="text-3xl font-bold">
                  {users.filter((u) => u.role === "Employee").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Users Grid */}
      <div>
        <h2 className="text-xl font-semibold mb-4">All Users ({filteredUsers.length})</h2>
        {filteredUsers.length === 0 ? (
          <Card className="p-12 border-dashed border-2">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <UsersIcon className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-medium">No users found</h3>
              <p className="text-muted-foreground mt-2">
                Try adjusting your search query
              </p>
            </div>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredUsers.map((u) => (
              <Card
                key={u.id}
                onClick={() => fetchUserDetails(u.id)}
                className="group relative overflow-hidden border-2 hover:border-primary/30 hover:shadow-xl hover:scale-[1.02] transition-all duration-300 cursor-pointer"
              >
                {/* Top colored bar */}
                <div className={`h-1.5 w-full ${getRoleColor(u.role)}`} />

                <CardContent className="p-6">
                  <div className="flex flex-col items-center text-center space-y-4">
                    {/* Avatar */}
                    <div className="relative">
                      <Avatar className="h-20 w-20 border-4 border-background shadow-lg">
                        <AvatarFallback
                          className={`text-2xl font-bold text-white ${getAvatarGradient(u.role)}`}
                        >
                          {u.userName.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      {u.role === "Manager" && (
                        <div className="absolute -top-1 -right-1 h-6 w-6 rounded-full bg-amber-500 flex items-center justify-center shadow-lg">
                          <Crown className="h-3.5 w-3.5 text-white" />
                        </div>
                      )}
                    </div>

                    {/* User Info */}
                    <div className="space-y-1">
                      <h3 className="text-lg font-bold group-hover:text-primary transition-colors">
                        {u.userName}
                      </h3>
                      <Badge
                        variant={u.role === "Manager" ? "default" : "secondary"}
                        className={`${u.role === "Manager" ? "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600" : ""}`}
                      >
                        {u.role}
                      </Badge>
                    </div>

                    {/* Details */}
                    <div className="w-full pt-4 border-t space-y-3">
                      <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                        <Mail className="h-4 w-4" />
                        <span className="truncate">{u.email}</span>
                      </div>
                      <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>Joined {format(new Date(u.createdAt), "MMM d, yyyy")}</span>
                      </div>
                    </div>

                    {/* Click indicator */}
                    <p className="text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                      Click to view details
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* User Details Sheet */}
      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
          {loadingDetails ? (
            <div className="flex items-center justify-center h-full">
              <CuteLoader size="md" text="Loading details" />
            </div>
          ) : selectedUser ? (
            <>
              <SheetHeader>
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16 border-4 border-background shadow-lg">
                    <AvatarFallback
                      className={`text-2xl font-bold text-white ${getAvatarGradient(selectedUser.role)}`}
                    >
                      {selectedUser.userName.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <SheetTitle className="text-2xl">{selectedUser.userName}</SheetTitle>
                    <SheetDescription className="flex items-center gap-2">
                      <Badge
                        variant={selectedUser.role === "Manager" ? "default" : "secondary"}
                        className={`${selectedUser.role === "Manager" ? "bg-gradient-to-r from-amber-500 to-orange-500" : ""}`}
                      >
                        {selectedUser.role}
                      </Badge>
                      <span>{selectedUser.email}</span>
                    </SheetDescription>
                  </div>
                </div>
              </SheetHeader>

              <div className="mt-6 space-y-6">
                {/* User Info */}
                <Card className="border-2">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>
                        Member since {format(new Date(selectedUser.createdAt), "MMMM d, yyyy")}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {/* Task Stats */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">Task Statistics</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <Card className="border-2 bg-gradient-to-br from-primary/5 to-purple-500/5">
                      <CardContent className="p-4 text-center">
                        <ListTodo className="h-6 w-6 mx-auto text-primary mb-2" />
                        <p className="text-2xl font-bold">{selectedUser.stats.totalTasks}</p>
                        <p className="text-xs text-muted-foreground">Total Tasks</p>
                      </CardContent>
                    </Card>
                    <Card className="border-2 bg-gradient-to-br from-gray-500/5 to-gray-600/5">
                      <CardContent className="p-4 text-center">
                        <Clock className="h-6 w-6 mx-auto text-gray-500 mb-2" />
                        <p className="text-2xl font-bold">{selectedUser.stats.pendingTasks}</p>
                        <p className="text-xs text-muted-foreground">Pending</p>
                      </CardContent>
                    </Card>
                    <Card className="border-2 bg-gradient-to-br from-blue-500/5 to-cyan-500/5">
                      <CardContent className="p-4 text-center">
                        <AlertCircle className="h-6 w-6 mx-auto text-blue-500 mb-2" />
                        <p className="text-2xl font-bold">{selectedUser.stats.inProgressTasks}</p>
                        <p className="text-xs text-muted-foreground">In Progress</p>
                      </CardContent>
                    </Card>
                    <Card className="border-2 bg-gradient-to-br from-green-500/5 to-emerald-500/5">
                      <CardContent className="p-4 text-center">
                        <CheckCircle2 className="h-6 w-6 mx-auto text-green-500 mb-2" />
                        <p className="text-2xl font-bold">{selectedUser.stats.completedTasks}</p>
                        <p className="text-xs text-muted-foreground">Completed</p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Progress Bar */}
                  {selectedUser.stats.totalTasks > 0 && (
                    <div className="mt-4 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Completion Rate</span>
                        <span className="font-medium text-green-500">
                          {Math.round((selectedUser.stats.completedTasks / selectedUser.stats.totalTasks) * 100)}%
                        </span>
                      </div>
                      <Progress
                        value={(selectedUser.stats.completedTasks / selectedUser.stats.totalTasks) * 100}
                        className="h-2"
                      />
                    </div>
                  )}
                </div>

                {/* Projects */}
                {selectedUser.projects.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-3">Projects ({selectedUser.projects.length})</h3>
                    <div className="space-y-2">
                      {selectedUser.projects.map((project) => (
                        <Card key={project.id} className="border hover:border-primary/30 transition-colors">
                          <CardContent className="p-3 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <FolderKanban className="h-4 w-4 text-primary" />
                              <span className="font-medium">{project.name}</span>
                            </div>
                            <Badge variant="secondary">{project.taskCount} tasks</Badge>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recent Tasks */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">
                    Assigned Tasks ({selectedUser.tasks.length})
                  </h3>
                  <ScrollArea className="h-[300px]">
                    {selectedUser.tasks.length === 0 ? (
                      <Card className="border-dashed border-2">
                        <CardContent className="p-6 text-center">
                          <ListTodo className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                          <p className="text-muted-foreground">No tasks assigned</p>
                        </CardContent>
                      </Card>
                    ) : (
                      <div className="space-y-3 pr-4">
                        {selectedUser.tasks.map((task) => (
                          <Card key={task.id} className="border-2 hover:border-primary/20 transition-colors">
                            <CardContent className="p-4">
                              <div className="space-y-2">
                                <div className="flex items-start justify-between gap-2">
                                  <h4 className="font-medium line-clamp-1">{task.title}</h4>
                                  <Badge className={getPriorityColor(task.priority)}>
                                    {task.priority}
                                  </Badge>
                                </div>
                                {task.description && (
                                  <p className="text-sm text-muted-foreground line-clamp-2">
                                    {task.description}
                                  </p>
                                )}
                                <div className="flex items-center justify-between text-xs">
                                  <Badge variant="outline" className={getStatusColor(task.status)}>
                                    {task.status === "In_Progress" ? "In Progress" : task.status}
                                  </Badge>
                                  <div className="flex items-center gap-3 text-muted-foreground">
                                    {task.projectName && (
                                      <span className="flex items-center gap-1">
                                        <FolderKanban className="h-3 w-3" />
                                        {task.projectName}
                                      </span>
                                    )}
                                    {task.dueDate && (
                                      <span className="flex items-center gap-1">
                                        <Calendar className="h-3 w-3" />
                                        {format(new Date(task.dueDate), "MMM d")}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </div>
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}

export default function UsersPage() {
  return (
    <ProtectedRoute requiredRole="Manager">
      <UsersContent />
    </ProtectedRoute>
  );
}
