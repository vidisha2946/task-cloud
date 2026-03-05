"use client";
import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/components/auth-provider";
import { ProtectedRoute } from "@/components/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  UserPlus,
  Sparkles,
  Send,
  Target,
  Briefcase,
  Users2,
  Zap,
  TrendingUp,
  Eye,
  EyeOff,
} from "lucide-react";
import { CuteLoader } from "@/components/ui/cute-loader";
import { format } from "date-fns";
import { useToast } from "@/lib/use-toast";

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

interface Project {
  id: number;
  name: string;
  description: string | null;
  taskLists: { id: number; name: string }[];
}

interface ProjectGroup {
  id: number;
  name: string;
  description: string | null;
  color: string;
}

function UsersContent() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<UserDetails | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  // Add Employee Modal
  const [isAddEmployeeOpen, setIsAddEmployeeOpen] = useState(false);
  const [newEmployee, setNewEmployee] = useState({
    userName: "",
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [addingEmployee, setAddingEmployee] = useState(false);

  // Assign Task/Project
  const [activeTab, setActiveTab] = useState("info");
  const [projects, setProjects] = useState<Project[]>([]);
  const [groups, setGroups] = useState<ProjectGroup[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(false);

  // New Task Form
  const [newTask, setNewTask] = useState({
    projectId: "",
    listId: "",
    title: "",
    description: "",
    priority: "Medium",
    dueDate: "",
  });
  const [assigningTask, setAssigningTask] = useState(false);

  // Assign to Project/Group
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [assigningProject, setAssigningProject] = useState(false);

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
        setActiveTab("info");
      }
    } catch (error) {
      console.error("Failed to fetch user details:", error);
    } finally {
      setLoadingDetails(false);
    }
  };

  const fetchProjectsAndGroups = async () => {
    setLoadingProjects(true);
    try {
      const [projectsRes, groupsRes] = await Promise.all([
        fetch("/api/projects"),
        fetch("/api/project-groups"),
      ]);

      if (projectsRes.ok) {
        const projectsData = await projectsRes.json();
        // Fetch task lists for each project
        const projectsWithLists = await Promise.all(
          projectsData.map(async (p: { id: number }) => {
            const res = await fetch(`/api/users/${selectedUser?.id}/assign-project`);
            if (res.ok) {
              const data = await res.json();
              return data.find((proj: Project) => proj.id === p.id) || p;
            }
            return p;
          })
        );
        setProjects(projectsWithLists.filter((p: Project) => p.taskLists?.length > 0));
      }

      if (groupsRes.ok) {
        const groupsData = await groupsRes.json();
        setGroups(groupsData);
      }
    } catch (error) {
      console.error("Failed to fetch projects/groups:", error);
    } finally {
      setLoadingProjects(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    if (isSheetOpen && selectedUser && activeTab === "assign") {
      fetchProjectsAndGroups();
    }
  }, [isSheetOpen, selectedUser, activeTab]);

  const handleAddEmployee = async () => {
    if (!newEmployee.userName || !newEmployee.email || !newEmployee.password) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    setAddingEmployee(true);
    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newEmployee),
      });

      if (response.ok) {
        const newUser = await response.json();
        setUsers((prev) => [newUser, ...prev]);
        setIsAddEmployeeOpen(false);
        setNewEmployee({ userName: "", email: "", password: "" });
        toast({
          title: "Employee Added!",
          description: `${newUser.userName} has been added successfully`,
        });
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Failed to add employee",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Failed to add employee:", error);
      toast({
        title: "Error",
        description: "Failed to add employee",
        variant: "destructive",
      });
    } finally {
      setAddingEmployee(false);
    }
  };

  const handleAssignTask = async () => {
    if (!newTask.listId || !newTask.title) {
      toast({
        title: "Missing Information",
        description: "Please select a project/list and enter a task title",
        variant: "destructive",
      });
      return;
    }

    setAssigningTask(true);
    try {
      const response = await fetch(`/api/users/${selectedUser?.id}/assign-task`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listId: parseInt(newTask.listId),
          title: newTask.title,
          description: newTask.description,
          priority: newTask.priority,
          dueDate: newTask.dueDate || null,
        }),
      });

      if (response.ok) {
        toast({
          title: "Task Assigned!",
          description: `Task "${newTask.title}" assigned to ${selectedUser?.userName}`,
        });
        setNewTask({
          projectId: "",
          listId: "",
          title: "",
          description: "",
          priority: "Medium",
          dueDate: "",
        });
        // Refresh user details
        fetchUserDetails(selectedUser!.id);
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Failed to assign task",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Failed to assign task:", error);
      toast({
        title: "Error",
        description: "Failed to assign task",
        variant: "destructive",
      });
    } finally {
      setAssigningTask(false);
    }
  };

  const handleAssignProject = async () => {
    if (!selectedProjectId && !selectedGroupId) {
      toast({
        title: "Missing Information",
        description: "Please select a project or group",
        variant: "destructive",
      });
      return;
    }

    setAssigningProject(true);
    try {
      const response = await fetch(`/api/users/${selectedUser?.id}/assign-project`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: selectedProjectId ? parseInt(selectedProjectId) : null,
          groupId: selectedGroupId ? parseInt(selectedGroupId) : null,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        toast({
          title: "Assigned Successfully!",
          description: data.message,
        });
        setSelectedProjectId("");
        setSelectedGroupId("");
        // Refresh user details
        fetchUserDetails(selectedUser!.id);
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Failed to assign",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Failed to assign:", error);
      toast({
        title: "Error",
        description: "Failed to assign",
        variant: "destructive",
      });
    } finally {
      setAssigningProject(false);
    }
  };

  // Filter to show only Employees (exclude Managers and PersonalUse)
  const employeeUsers = users.filter((u) => u.role === "Employee");

  const filteredUsers = employeeUsers.filter(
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
      case "High": return "text-red-700 bg-red-100 dark:text-red-300 dark:bg-red-500/20 border border-red-200 dark:border-red-500/30";
      case "Medium": return "text-amber-700 bg-amber-100 dark:text-amber-300 dark:bg-amber-500/20 border border-amber-200 dark:border-amber-500/30";
      case "Low": return "text-emerald-700 bg-emerald-100 dark:text-emerald-300 dark:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-500/30";
      default: return "text-gray-700 bg-gray-100 dark:text-gray-300 dark:bg-gray-500/20 border border-gray-200 dark:border-gray-500/30";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Completed": return "text-emerald-700 bg-emerald-100 dark:text-emerald-300 dark:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-500/30";
      case "In_Progress": return "text-blue-700 bg-blue-100 dark:text-blue-300 dark:bg-blue-500/20 border border-blue-200 dark:border-blue-500/30";
      case "Pending": return "text-slate-700 bg-slate-100 dark:text-slate-300 dark:bg-slate-500/20 border border-slate-200 dark:border-slate-500/30";
      default: return "text-gray-700 bg-gray-100 dark:text-gray-300 dark:bg-gray-500/20 border border-gray-200 dark:border-gray-500/30";
    }
  };

  const selectedProjectLists = projects.find(p => p.id.toString() === newTask.projectId)?.taskLists || [];

  return (
    <div className="space-y-6">
      {/* Header with gradient background */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 p-8 text-white">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjEpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-30" />
        <div className="relative flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                <Users2 className="h-6 w-6" />
              </div>
              <h1 className="text-3xl font-bold">Team Management</h1>
            </div>
            <p className="text-white/80 max-w-md">
              Manage your team, assign tasks, and organize projects efficiently
            </p>
          </div>
          <Button
            onClick={() => setIsAddEmployeeOpen(true)}
            className="bg-white text-purple-600 hover:bg-white/90 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            size="lg"
          >
            <UserPlus className="h-5 w-5 mr-2" />
            Add Employee
          </Button>
        </div>
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
        <div className="absolute -top-10 -left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-primary" />
        <Input
          placeholder="Search users by name or email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-12 h-12 border-2 focus:border-primary transition-colors rounded-xl"
        />
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="relative overflow-hidden border-2 hover:border-primary/30 transition-colors">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-bl-full" />
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg">
                <UsersIcon className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Employees</p>
                <p className="text-3xl font-bold">{employeeUsers.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-2 hover:border-blue-500/30 transition-colors">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-bl-full" />
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg">
                <UserCircle className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Employees</p>
                <p className="text-3xl font-bold">
                  {Math.floor(employeeUsers.length * 0.7)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-2 hover:border-emerald-500/30 transition-colors">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-emerald-500/20 to-green-500/20 rounded-bl-full" />
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-emerald-500 to-green-500 flex items-center justify-center shadow-lg">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Online Now</p>
                <p className="text-3xl font-bold">{Math.floor(employeeUsers.length * 0.4)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Users Grid */}
      <div>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          Employees ({filteredUsers.length})
        </h2>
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
                className="group relative overflow-hidden border-2 hover:border-primary/30 transition-colors cursor-pointer"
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
                      <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-emerald-500 flex items-center justify-center shadow-lg">
                        <Zap className="h-3.5 w-3.5 text-white" />
                      </div>
                    </div>

                    {/* User Info */}
                    <div className="space-y-1">
                      <h3 className="text-lg font-bold group-hover:text-primary transition-colors">
                        {u.userName}
                      </h3>
                      <Badge variant="secondary">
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
                    <div className="flex items-center gap-2 text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                      <Target className="h-4 w-4" />
                      <span>Click to manage & assign tasks</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Add Employee Dialog - Premium UI with Beautiful Light/Dark Mode */}
      <Dialog open={isAddEmployeeOpen} onOpenChange={setIsAddEmployeeOpen}>
        <DialogContent className="w-[95vw] sm:max-w-xl p-0 overflow-hidden border-0 shadow-2xl bg-background rounded-2xl sm:rounded-3xl backdrop-blur-xl max-h-[95vh] flex flex-col">
          {/* Beautiful Gradient Header with Glass Effect */}
          <div className="relative overflow-hidden bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500 dark:from-violet-600 dark:via-purple-600 dark:to-fuchsia-600 p-5 sm:p-8 flex-shrink-0">
            {/* Animated Decorative elements */}
            <div className="absolute -top-16 -right-16 w-40 h-40 bg-white/15 rounded-full blur-3xl animate-pulse" />
            <div className="absolute -bottom-10 -left-10 w-36 h-36 bg-pink-300/25 rounded-full blur-2xl" />
            <div className="absolute top-6 right-24 w-20 h-20 bg-indigo-300/25 rounded-full blur-xl animate-bounce-cute-infinite" />
            <div className="absolute bottom-8 right-10 w-4 h-4 bg-white/50 rounded-full animate-pulse" />
            <div className="absolute top-10 left-1/4 w-3 h-3 bg-white/40 rounded-full animate-bounce-cute-infinite" />
            <div className="absolute top-1/2 right-1/3 w-2 h-2 bg-yellow-200/40 rounded-full animate-ping" />

            {/* Subtle Grid pattern overlay */}
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDEwIEwgNDAgMTAgTSAxMCAwIEwgMTAgNDAgTSAwIDIwIEwgNDAgMjAgTSAyMCAwIEwgMjAgNDAgTSAwIDMwIEwgNDAgMzAgTSAzMCAwIEwgMzAgNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjA1KSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-60" />

            <div className="relative flex items-center gap-3 sm:gap-5">
              <div className="h-14 w-14 sm:h-18 sm:w-18 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-xl border border-white/30 group hover:scale-110 hover:rotate-3 transition-all duration-300 cursor-pointer flex-shrink-0">
                <UserPlus className="h-7 w-7 sm:h-9 sm:w-9 text-white drop-shadow-lg group-hover:scale-110 transition-transform" />
              </div>
              <div>
                <DialogTitle className="text-xl sm:text-2xl font-bold text-white drop-shadow-md tracking-tight">
                  Add New Employee
                </DialogTitle>
                <DialogDescription className="text-white/90 mt-1.5 text-sm font-medium">
                  Welcome a new team member to your organization
                </DialogDescription>
              </div>
            </div>
          </div>

          {/* Form Content with Enhanced Styling */}
          <div className="p-4 sm:p-7 space-y-5 sm:space-y-6 bg-background overflow-y-auto flex-1">
            {/* Live Preview Card - Enhanced */}
            {newEmployee.userName && (
              <div className="p-4 sm:p-5 rounded-2xl bg-primary/5 border border-primary/20 shadow-lg animate-fade-in-up backdrop-blur-sm">
                <div className="text-xs text-primary mb-4 flex items-center gap-2 font-bold uppercase tracking-wider">
                  <span className="p-1 rounded-md bg-primary/20 inline-flex">
                    <Sparkles className="h-3.5 w-3.5" />
                  </span>
                  Live Preview
                </div>
                <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                  <div className="h-12 w-12 sm:h-16 sm:w-16 rounded-2xl bg-gradient-to-br from-violet-400 via-purple-500 to-fuchsia-500 dark:from-violet-500 dark:via-purple-500 dark:to-fuchsia-500 flex items-center justify-center shadow-xl shadow-purple-500/30 dark:shadow-purple-800/40 ring-4 ring-white/80 dark:ring-slate-800/80 transform hover:scale-105 transition-transform flex-shrink-0">
                    <span className="text-xl sm:text-2xl font-bold text-white drop-shadow-md">
                      {newEmployee.userName.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-foreground truncate text-lg tracking-tight">
                      {newEmployee.userName || "Username"}
                    </p>
                    <p className="text-sm text-muted-foreground truncate mt-0.5">
                      {newEmployee.email || "email@example.com"}
                    </p>
                  </div>
                  <Badge className="bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 text-white border-0 shadow-lg shadow-purple-500/25 px-4 py-1.5 font-bold text-xs uppercase tracking-wide">
                    Employee
                  </Badge>
                </div>
              </div>
            )}

            {/* Username Field - Enhanced */}
            <div className="space-y-3">
              <Label htmlFor="userName" className="text-sm font-bold flex items-center gap-2.5 text-foreground">
                <div className="p-2 rounded-xl bg-primary/10 shadow-sm">
                  <UserCircle className="h-4 w-4 text-primary" />
                </div>
                Username
                <span className="text-destructive text-xs">*</span>
              </Label>
              <div className="relative group">
                <Input
                  id="userName"
                  placeholder="Enter username"
                  value={newEmployee.userName}
                  onChange={(e) => setNewEmployee({ ...newEmployee, userName: e.target.value })}
                  className="h-11 sm:h-14 pl-5 pr-14 border-2 border-border focus:border-primary bg-card text-foreground placeholder:text-muted-foreground transition-all duration-300 rounded-2xl shadow-sm hover:shadow-md focus:shadow-xl focus:shadow-primary/20 focus:ring-4 focus:ring-primary/10 font-medium"
                />
                {newEmployee.userName && (
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-xl bg-success/10 shadow-sm animate-pop-in">
                    <CheckCircle2 className="h-4 w-4 text-success" />
                  </div>
                )}
              </div>
            </div>

            {/* Email Field - Enhanced */}
            <div className="space-y-3">
              <Label htmlFor="email" className="text-sm font-bold flex items-center gap-2.5 text-foreground">
                <div className="p-2 rounded-xl bg-secondary/30 shadow-sm">
                  <Mail className="h-4 w-4 text-primary" />
                </div>
                Email Address
                <span className="text-destructive text-xs">*</span>
              </Label>
              <div className="relative group">
                <Input
                  id="email"
                  type="email"
                  placeholder="employee@company.com"
                  value={newEmployee.email}
                  onChange={(e) => setNewEmployee({ ...newEmployee, email: e.target.value })}
                  className="h-11 sm:h-14 pl-5 pr-14 border-2 border-border focus:border-primary bg-card text-foreground placeholder:text-muted-foreground transition-all duration-300 rounded-2xl shadow-sm hover:shadow-md focus:shadow-xl focus:shadow-primary/20 focus:ring-4 focus:ring-primary/10 font-medium"
                />
                {newEmployee.email && newEmployee.email.includes("@") && (
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-xl bg-gradient-to-br from-emerald-100 to-emerald-200/60 dark:from-emerald-900/60 dark:to-emerald-800/40 shadow-sm animate-pop-in">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                )}
              </div>
            </div>

            {/* Password Field - Enhanced */}
            <div className="space-y-3">
              <Label htmlFor="password" className="text-sm font-bold flex items-center gap-2.5 text-foreground">
                <div className="p-2 rounded-xl bg-accent/30 shadow-sm">
                  <Shield className="h-4 w-4 text-primary" />
                </div>
                Password
                <span className="text-destructive text-xs">*</span>
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a strong password"
                  value={newEmployee.password}
                  onChange={(e) => setNewEmployee({ ...newEmployee, password: e.target.value })}
                  className="h-11 sm:h-14 pl-5 pr-16 border-2 border-border focus:border-primary bg-card text-foreground placeholder:text-muted-foreground transition-all duration-300 rounded-2xl shadow-sm hover:shadow-md focus:shadow-xl focus:shadow-primary/20 focus:ring-4 focus:ring-primary/10 font-medium"
                />
                <button
                  type="button"
                  title={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center rounded-xl bg-primary/10 hover:bg-primary/20 border border-primary/20 hover:border-primary/40 transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-primary" />
                  ) : (
                    <Eye className="h-4 w-4 text-primary" />
                  )}
                </button>
              </div>
              {/* Enhanced Password Strength Indicator */}
              {newEmployee.password && (
                <div className="space-y-3 pt-3 animate-fade-in-up">
                  <div className="flex gap-2">
                    <div className={`h-2 flex-1 rounded-full transition-all duration-500 ${newEmployee.password.length >= 1 ? "bg-gradient-to-r from-red-400 to-orange-400 shadow-sm shadow-red-300/50" : "bg-muted"}`} />
                    <div className={`h-2 flex-1 rounded-full transition-all duration-500 ${newEmployee.password.length >= 4 ? "bg-gradient-to-r from-orange-400 to-amber-400 shadow-sm shadow-orange-300/50" : "bg-muted"}`} />
                    <div className={`h-2 flex-1 rounded-full transition-all duration-500 ${newEmployee.password.length >= 6 ? "bg-gradient-to-r from-amber-400 to-lime-400 shadow-sm shadow-amber-300/50" : "bg-muted"}`} />
                    <div className={`h-2 flex-1 rounded-full transition-all duration-500 ${newEmployee.password.length >= 8 ? "bg-gradient-to-r from-lime-400 to-emerald-500 shadow-sm shadow-emerald-300/50" : "bg-muted"}`} />
                  </div>
                  <div className="flex items-center gap-2.5 px-1">
                    <div className={`w-2.5 h-2.5 rounded-full shadow-sm ${
                      newEmployee.password.length < 4 ? "bg-red-500 shadow-red-400/50" :
                      newEmployee.password.length < 6 ? "bg-orange-500 shadow-orange-400/50" :
                      newEmployee.password.length < 8 ? "bg-amber-500 shadow-amber-400/50" : "bg-emerald-500 shadow-emerald-400/50"
                    } animate-pulse`} />
                    <p className={`text-xs font-bold tracking-wide ${
                      newEmployee.password.length < 4 ? "text-red-500 dark:text-red-400" :
                      newEmployee.password.length < 6 ? "text-orange-500 dark:text-orange-400" :
                      newEmployee.password.length < 8 ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400"
                    }`}>
                      {newEmployee.password.length < 4 && "Weak - Add more characters"}
                      {newEmployee.password.length >= 4 && newEmployee.password.length < 6 && "Fair - Keep going"}
                      {newEmployee.password.length >= 6 && newEmployee.password.length < 8 && "Good - Almost there"}
                      {newEmployee.password.length >= 8 && "Strong - Excellent!"}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer with Premium Buttons - Enhanced */}
          <div className="px-4 sm:px-7 pb-4 sm:pb-7 pt-3 flex gap-3 sm:gap-4 bg-background border-t border-border flex-shrink-0">
            <Button
              variant="outline"
              onClick={() => setIsAddEmployeeOpen(false)}
              className="flex-1 h-11 sm:h-14 rounded-2xl border-2 border-border hover:bg-muted text-muted-foreground font-bold hover:border-border/80 transition-all duration-300 hover:shadow-md"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddEmployee}
              disabled={addingEmployee || !newEmployee.userName || !newEmployee.email || !newEmployee.password}
              className="flex-1 h-11 sm:h-14 rounded-2xl bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-600 hover:via-purple-600 hover:to-fuchsia-600 text-white font-bold shadow-xl shadow-purple-500/30 dark:shadow-purple-900/50 hover:shadow-2xl hover:shadow-purple-500/40 transition-all duration-300 disabled:opacity-50 disabled:shadow-none disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98] text-sm uppercase tracking-wide"
            >
              {addingEmployee ? (
                <CuteLoader size="sm" />
              ) : (
                <>
                  <Sparkles className="h-5 w-5 mr-2" />
                  Add to Team
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* User Details Sheet */}
      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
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
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Badge
                        variant={selectedUser.role === "Manager" ? "default" : "secondary"}
                        className={`${selectedUser.role === "Manager" ? "bg-gradient-to-r from-amber-500 to-orange-500" : ""}`}
                      >
                        {selectedUser.role}
                      </Badge>
                      <span>{selectedUser.email}</span>
                    </div>
                  </div>
                </div>
              </SheetHeader>

              {/* Tabs for Info, Tasks, and Assignment */}
              <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-6">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="info" className="flex items-center gap-2">
                    <UserCircle className="h-4 w-4" />
                    Info
                  </TabsTrigger>
                  <TabsTrigger value="tasks" className="flex items-center gap-2">
                    <ListTodo className="h-4 w-4" />
                    Tasks
                  </TabsTrigger>
                  <TabsTrigger value="assign" className="flex items-center gap-2">
                    <Send className="h-4 w-4" />
                    Assign
                  </TabsTrigger>
                </TabsList>

                {/* Info Tab */}
                <TabsContent value="info" className="space-y-6 mt-4">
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
                </TabsContent>

                {/* Tasks Tab */}
                <TabsContent value="tasks" className="mt-4">
                  <div>
                    <h3 className="text-lg font-semibold mb-3">
                      Assigned Tasks ({selectedUser.tasks.length})
                    </h3>
                    <ScrollArea className="h-[400px]">
                      {selectedUser.tasks.length === 0 ? (
                        <Card className="border-dashed border-2">
                          <CardContent className="p-6 text-center">
                            <ListTodo className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                            <p className="text-muted-foreground">No tasks assigned</p>
                            <Button
                              variant="link"
                              onClick={() => setActiveTab("assign")}
                              className="mt-2"
                            >
                              Assign a task now
                            </Button>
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
                </TabsContent>

                {/* Assign Tab */}
                <TabsContent value="assign" className="space-y-6 mt-4">
                  {loadingProjects ? (
                    <div className="flex items-center justify-center py-8">
                      <CuteLoader size="md" text="Loading projects" />
                    </div>
                  ) : (
                    <>
                      {/* Assign New Task */}
                      <Card className="border-2 border-primary/20">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-lg flex items-center gap-2">
                            <Target className="h-5 w-5 text-primary" />
                            Assign New Task
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label>Project</Label>
                              <Select
                                value={newTask.projectId}
                                onValueChange={(value) => setNewTask({ ...newTask, projectId: value, listId: "" })}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select project" />
                                </SelectTrigger>
                                <SelectContent>
                                  {projects.map((p) => (
                                    <SelectItem key={p.id} value={p.id.toString()}>
                                      {p.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2">
                              <Label>Task List</Label>
                              <Select
                                value={newTask.listId}
                                onValueChange={(value) => setNewTask({ ...newTask, listId: value })}
                                disabled={!newTask.projectId}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select list" />
                                </SelectTrigger>
                                <SelectContent>
                                  {selectedProjectLists.map((list) => (
                                    <SelectItem key={list.id} value={list.id.toString()}>
                                      {list.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label>Task Title</Label>
                            <Input
                              placeholder="Enter task title"
                              value={newTask.title}
                              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Description (Optional)</Label>
                            <Textarea
                              placeholder="Enter task description"
                              value={newTask.description}
                              onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                              rows={2}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label>Priority</Label>
                              <Select
                                value={newTask.priority}
                                onValueChange={(value) => setNewTask({ ...newTask, priority: value })}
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
                              <Label>Due Date (Optional)</Label>
                              <Input
                                type="date"
                                value={newTask.dueDate}
                                onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                              />
                            </div>
                          </div>
                          <Button
                            onClick={handleAssignTask}
                            disabled={assigningTask}
                            className="w-full bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90"
                          >
                            {assigningTask ? (
                              <CuteLoader size="sm" />
                            ) : (
                              <>
                                <Send className="h-4 w-4 mr-2" />
                                Assign Task
                              </>
                            )}
                          </Button>
                        </CardContent>
                      </Card>

                      {/* Assign to Project or Group */}
                      <Card className="border-2 border-blue-500/20">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-lg flex items-center gap-2">
                            <Briefcase className="h-5 w-5 text-blue-500" />
                            Add to Project or Group
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="space-y-2">
                            <Label>Add to Project</Label>
                            <Select
                              value={selectedProjectId}
                              onValueChange={(value) => {
                                setSelectedProjectId(value);
                                setSelectedGroupId("");
                              }}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select a project" />
                              </SelectTrigger>
                              <SelectContent>
                                {projects.map((p) => (
                                  <SelectItem key={p.id} value={p.id.toString()}>
                                    {p.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="flex items-center gap-4">
                            <div className="flex-1 h-px bg-border" />
                            <span className="text-sm text-muted-foreground">OR</span>
                            <div className="flex-1 h-px bg-border" />
                          </div>

                          <div className="space-y-2">
                            <Label>Add to Project Group</Label>
                            <Select
                              value={selectedGroupId}
                              onValueChange={(value) => {
                                setSelectedGroupId(value);
                                setSelectedProjectId("");
                              }}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select a group" />
                              </SelectTrigger>
                              <SelectContent>
                                {groups.length === 0 ? (
                                  <SelectItem value="_empty" disabled>
                                    No groups available
                                  </SelectItem>
                                ) : (
                                  groups.map((g) => (
                                    <SelectItem key={g.id} value={g.id.toString()}>
                                      <div className="flex items-center gap-2">
                                        <div
                                          className="w-3 h-3 rounded-full"
                                          style={{ backgroundColor: g.color || "#8B5CF6" }}
                                        />
                                        {g.name}
                                      </div>
                                    </SelectItem>
                                  ))
                                )}
                              </SelectContent>
                            </Select>
                          </div>

                          <Button
                            onClick={handleAssignProject}
                            disabled={assigningProject || (!selectedProjectId && !selectedGroupId)}
                            className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
                          >
                            {assigningProject ? (
                              <CuteLoader size="sm" />
                            ) : (
                              <>
                                <Briefcase className="h-4 w-4 mr-2" />
                                Add to {selectedGroupId ? "Group" : "Project"}
                              </>
                            )}
                          </Button>
                        </CardContent>
                      </Card>
                    </>
                  )}
                </TabsContent>
              </Tabs>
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
