"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/components/auth-provider";
import { ProtectedRoute } from "@/components/protected-route";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Search,
  Shield,
  Users,
  FolderKanban,
  Plus,
  Sparkles,
  Palette,
  Edit2,
  Trash2,
  UsersRound,
  Layers3,
  Network,
  Crown,
  CheckCircle2,
  Clock,
  Target,
  Boxes,
  LayoutGrid,
} from "lucide-react";
import { CuteLoader } from "@/components/ui/cute-loader";
import { format } from "date-fns";
import { useToast } from "@/lib/use-toast";

interface GroupMember {
  id: number;
  userName: string;
  email: string;
  role: string | null;
}

interface GroupProject {
  id: number;
  name: string;
  totalTasks?: number;
  completedTasks?: number;
  progress?: number;
}

interface ProjectGroup {
  id: number;
  name: string;
  description: string | null;
  color: string | null;
  icon: string | null;
  createdBy: string;
  createdAt: string;
  projectCount: number;
  memberCount: number;
  projects: GroupProject[];
  members: GroupMember[];
}

interface User {
  id: number;
  userName: string;
  email: string;
  role: string;
}

interface Project {
  id: number;
  projectName: string;
  description: string | null;
}

const colorOptions = [
  { name: "Purple", value: "#8B5CF6" },
  { name: "Blue", value: "#3B82F6" },
  { name: "Cyan", value: "#06B6D4" },
  { name: "Emerald", value: "#10B981" },
  { name: "Amber", value: "#F59E0B" },
  { name: "Rose", value: "#F43F5E" },
  { name: "Pink", value: "#EC4899" },
  { name: "Indigo", value: "#6366F1" },
];

function ProjectGroupsContent() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [groups, setGroups] = useState<ProjectGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Create/Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<ProjectGroup | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    color: "#8B5CF6",
  });
  const [selectedMembers, setSelectedMembers] = useState<number[]>([]);
  const [selectedProjects, setSelectedProjects] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);

  // Available data for selection
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const [availableProjects, setAvailableProjects] = useState<Project[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Delete confirmation
  const [deleteGroupId, setDeleteGroupId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Selected group detail view
  const [selectedGroup, setSelectedGroup] = useState<ProjectGroup | null>(null);

  const fetchGroups = useCallback(async () => {
    try {
      const response = await fetch("/api/project-groups");
      if (response.ok) {
        const data = await response.json();
        setGroups(data);
      }
    } catch (error) {
      console.error("Failed to fetch groups:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAvailableData = async () => {
    setLoadingData(true);
    try {
      const [usersRes, projectsRes] = await Promise.all([
        fetch("/api/users?employeesOnly=true"),
        fetch("/api/projects"),
      ]);

      if (usersRes.ok) {
        const data = await usersRes.json();
        setAvailableUsers(data);
      }

      if (projectsRes.ok) {
        const data = await projectsRes.json();
        setAvailableProjects(data);
      }
    } catch (error) {
      console.error("Failed to fetch available data:", error);
    } finally {
      setLoadingData(false);
    }
  };

  const fetchGroupDetails = async (groupId: number) => {
    try {
      const response = await fetch(`/api/project-groups/${groupId}`);
      if (response.ok) {
        const data = await response.json();
        setSelectedGroup(data);
      }
    } catch (error) {
      console.error("Failed to fetch group details:", error);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  const openCreateModal = () => {
    setEditingGroup(null);
    setFormData({ name: "", description: "", color: "#8B5CF6" });
    setSelectedMembers([]);
    setSelectedProjects([]);
    setIsModalOpen(true);
    fetchAvailableData();
  };

  const openEditModal = (group: ProjectGroup) => {
    setEditingGroup(group);
    setFormData({
      name: group.name,
      description: group.description || "",
      color: group.color || "#8B5CF6",
    });
    setSelectedMembers(group.members.map((m) => m.id));
    setSelectedProjects(group.projects.map((p) => p.id));
    setIsModalOpen(true);
    fetchAvailableData();
  };

  const handleSave = async () => {
    if (!formData.name) {
      toast({
        title: "Missing Information",
        description: "Please enter a group name",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      const url = editingGroup
        ? `/api/project-groups/${editingGroup.id}`
        : "/api/project-groups";
      const method = editingGroup ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          color: formData.color,
          memberIds: selectedMembers,
          projectIds: selectedProjects,
        }),
      });

      if (response.ok) {
        toast({
          title: editingGroup ? "Group Updated!" : "Group Created!",
          description: `${formData.name} has been ${editingGroup ? "updated" : "created"} successfully`,
        });
        setIsModalOpen(false);
        fetchGroups();
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Failed to save group",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Failed to save group:", error);
      toast({
        title: "Error",
        description: "Failed to save group",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteGroupId) return;

    setDeleting(true);
    try {
      const response = await fetch(`/api/project-groups/${deleteGroupId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast({
          title: "Group Deleted",
          description: "The group has been deleted successfully",
        });
        setDeleteGroupId(null);
        fetchGroups();
        if (selectedGroup?.id === deleteGroupId) {
          setSelectedGroup(null);
        }
      } else {
        const error = await response.json();
        toast({
          title: "Error",
          description: error.error || "Failed to delete group",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Failed to delete group:", error);
      toast({
        title: "Error",
        description: "Failed to delete group",
        variant: "destructive",
      });
    } finally {
      setDeleting(false);
    }
  };

  const filteredGroups = groups.filter(
    (g) =>
      g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.description?.toLowerCase().includes(searchQuery.toLowerCase())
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
        <CuteLoader size="lg" text="Loading groups" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with unique gradient */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-8 text-white">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-4 left-4 w-32 h-32 border-4 border-white/30 rounded-full" />
          <div className="absolute top-8 left-8 w-32 h-32 border-4 border-white/20 rounded-full" />
          <div className="absolute bottom-4 right-4 w-48 h-48 border-4 border-white/20 rounded-full" />
          <div className="absolute bottom-8 right-8 w-48 h-48 border-4 border-white/10 rounded-full" />
        </div>
        <div className="relative flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                <Network className="h-6 w-6" />
              </div>
              <h1 className="text-3xl font-bold">Project Groups</h1>
            </div>
            <p className="text-white/80 max-w-md">
              Organize your projects and team members into manageable groups
            </p>
          </div>
          <Button
            onClick={openCreateModal}
            className="bg-white text-purple-600 hover:bg-white/90 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            size="lg"
          >
            <Plus className="h-5 w-5 mr-2" />
            Create Group
          </Button>
        </div>
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
        <div className="absolute -top-10 -left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="relative overflow-hidden border-2 hover:border-indigo-500/30 transition-all duration-300 hover:shadow-lg group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-bl-full transition-transform group-hover:scale-110" />
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                <Boxes className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Groups</p>
                <p className="text-3xl font-bold">{groups.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-2 hover:border-cyan-500/30 transition-all duration-300 hover:shadow-lg group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-bl-full transition-transform group-hover:scale-110" />
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center shadow-lg">
                <FolderKanban className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Projects in Groups</p>
                <p className="text-3xl font-bold">
                  {groups.reduce((acc, g) => acc + g.projectCount, 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden border-2 hover:border-emerald-500/30 transition-all duration-300 hover:shadow-lg group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-emerald-500/20 to-green-500/20 rounded-bl-full transition-transform group-hover:scale-110" />
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-emerald-500 to-green-500 flex items-center justify-center shadow-lg">
                <UsersRound className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Team Members</p>
                <p className="text-3xl font-bold">
                  {groups.reduce((acc, g) => acc + g.memberCount, 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-primary" />
        <Input
          placeholder="Search groups..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-12 h-12 border-2 focus:border-primary transition-colors rounded-xl"
        />
      </div>

      {/* Groups Grid and Detail View */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Groups List */}
        <div className="lg:col-span-2">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            All Groups ({filteredGroups.length})
          </h2>

          {filteredGroups.length === 0 ? (
            <Card className="p-12 border-dashed border-2">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                  <Layers3 className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-lg font-medium">No groups found</h3>
                <p className="text-muted-foreground mt-2">
                  Create your first project group to organize your team
                </p>
                <Button onClick={openCreateModal} className="mt-4">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Group
                </Button>
              </div>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredGroups.map((group) => (
                <Card
                  key={group.id}
                  onClick={() => fetchGroupDetails(group.id)}
                  className={`group relative overflow-hidden border-2 cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-[1.02] ${
                    selectedGroup?.id === group.id
                      ? "border-primary ring-2 ring-primary/20"
                      : "hover:border-primary/30"
                  }`}
                >
                  {/* Colored top bar */}
                  <div
                    className="h-2 w-full"
                    style={{ backgroundColor: group.color || "#8B5CF6" }}
                  />

                  {/* Shimmer effect */}
                  <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md"
                          style={{ backgroundColor: group.color || "#8B5CF6" }}
                        >
                          <LayoutGrid className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg group-hover:text-primary transition-colors">
                            {group.name}
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            by {group.createdBy}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditModal(group);
                          }}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteGroupId(group.id);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {group.description && (
                      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                        {group.description}
                      </p>
                    )}

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <Badge variant="secondary" className="flex items-center gap-1">
                          <FolderKanban className="h-3 w-3" />
                          {group.projectCount} projects
                        </Badge>
                        <Badge variant="outline" className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {group.memberCount} members
                        </Badge>
                      </div>
                    </div>

                    {/* Member avatars */}
                    {group.members.length > 0 && (
                      <div className="flex items-center mt-4 pt-4 border-t">
                        <div className="flex -space-x-2">
                          {group.members.slice(0, 4).map((member) => (
                            <Avatar
                              key={member.id}
                              className="h-8 w-8 border-2 border-background"
                            >
                              <AvatarFallback className="text-xs bg-gradient-to-br from-primary to-purple-600 text-white">
                                {member.userName.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                          ))}
                          {group.members.length > 4 && (
                            <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium border-2 border-background">
                              +{group.members.length - 4}
                            </div>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground ml-3">
                          Team members
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Group Details Panel */}
        <div className="lg:col-span-1">
          <Card className="sticky top-4 border-2">
            {selectedGroup ? (
              <>
                <CardHeader
                  className="pb-3"
                  style={{ backgroundColor: `${selectedGroup.color}10` }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg"
                      style={{ backgroundColor: selectedGroup.color || "#8B5CF6" }}
                    >
                      <LayoutGrid className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <CardTitle>{selectedGroup.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        Created {format(new Date(selectedGroup.createdAt), "MMM d, yyyy")}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6 pt-4">
                  {selectedGroup.description && (
                    <p className="text-sm text-muted-foreground">
                      {selectedGroup.description}
                    </p>
                  )}

                  {/* Projects in Group */}
                  <div>
                    <h4 className="font-semibold flex items-center gap-2 mb-3">
                      <FolderKanban className="h-4 w-4 text-primary" />
                      Projects ({selectedGroup.projects.length})
                    </h4>
                    <ScrollArea className="h-[200px]">
                      {selectedGroup.projects.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No projects assigned</p>
                      ) : (
                        <div className="space-y-2 pr-4">
                          {selectedGroup.projects.map((project) => (
                            <Card key={project.id} className="border">
                              <CardContent className="p-3">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="font-medium text-sm">{project.name}</span>
                                  <Badge variant="secondary" className="text-xs">
                                    {project.totalTasks || 0} tasks
                                  </Badge>
                                </div>
                                {(project.totalTasks || 0) > 0 && (
                                  <div className="space-y-1">
                                    <div className="flex justify-between text-xs">
                                      <span className="text-muted-foreground">Progress</span>
                                      <span className="text-emerald-500">
                                        {project.progress || 0}%
                                      </span>
                                    </div>
                                    <Progress value={project.progress || 0} className="h-1.5" />
                                  </div>
                                )}
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      )}
                    </ScrollArea>
                  </div>

                  {/* Members in Group */}
                  <div>
                    <h4 className="font-semibold flex items-center gap-2 mb-3">
                      <Users className="h-4 w-4 text-primary" />
                      Team Members ({selectedGroup.members.length})
                    </h4>
                    <ScrollArea className="h-[200px]">
                      {selectedGroup.members.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No members assigned</p>
                      ) : (
                        <div className="space-y-2 pr-4">
                          {selectedGroup.members.map((member) => (
                            <div
                              key={member.id}
                              className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors"
                            >
                              <Avatar className="h-9 w-9">
                                <AvatarFallback className="bg-gradient-to-br from-primary to-purple-600 text-white text-sm">
                                  {member.userName.charAt(0).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm truncate">
                                  {member.userName}
                                </p>
                                <p className="text-xs text-muted-foreground truncate">
                                  {member.email}
                                </p>
                              </div>
                              {member.role && (
                                <Badge variant="outline" className="text-xs">
                                  {member.role}
                                </Badge>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </ScrollArea>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-4 border-t">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => openEditModal(selectedGroup)}
                    >
                      <Edit2 className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      className="flex-1"
                      onClick={() => setDeleteGroupId(selectedGroup.id)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </>
            ) : (
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                  <Target className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="font-medium text-lg">Select a Group</h3>
                <p className="text-sm text-muted-foreground mt-2">
                  Click on a group card to view details, projects, and members
                </p>
              </CardContent>
            )}
          </Card>
        </div>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {editingGroup ? (
                <>
                  <Edit2 className="h-5 w-5 text-primary" />
                  Edit Group
                </>
              ) : (
                <>
                  <Plus className="h-5 w-5 text-primary" />
                  Create New Group
                </>
              )}
            </DialogTitle>
            <DialogDescription>
              {editingGroup
                ? "Update the group details, members, and projects"
                : "Create a new project group to organize your team and projects"}
            </DialogDescription>
          </DialogHeader>

          {loadingData ? (
            <div className="flex items-center justify-center py-8">
              <CuteLoader size="md" text="Loading data" />
            </div>
          ) : (
            <div className="space-y-6 py-4">
              {/* Basic Info */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Group Name</Label>
                  <Input
                    id="name"
                    placeholder="e.g., Frontend Team"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe this group's purpose..."
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    rows={2}
                  />
                </div>

                {/* Color Selection */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Palette className="h-4 w-4" />
                    Group Color
                  </Label>
                  <div className="flex gap-2 flex-wrap">
                    {colorOptions.map((color) => (
                      <button
                        key={color.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, color: color.value })}
                        className={`w-10 h-10 rounded-xl transition-all duration-200 hover:scale-110 ${
                          formData.color === color.value
                            ? "ring-2 ring-offset-2 ring-primary scale-110"
                            : ""
                        }`}
                        style={{ backgroundColor: color.value }}
                        title={color.name}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Members Selection */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Team Members
                </Label>
                <Card className="border-2">
                  <ScrollArea className="h-[150px] p-4">
                    {availableUsers.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        No employees available
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {availableUsers.map((u) => (
                          <div
                            key={u.id}
                            className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50"
                          >
                            <Checkbox
                              id={`user-${u.id}`}
                              checked={selectedMembers.includes(u.id)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelectedMembers([...selectedMembers, u.id]);
                                } else {
                                  setSelectedMembers(
                                    selectedMembers.filter((id) => id !== u.id)
                                  );
                                }
                              }}
                            />
                            <Avatar className="h-8 w-8">
                              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white text-sm">
                                {u.userName.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <label
                                htmlFor={`user-${u.id}`}
                                className="text-sm font-medium cursor-pointer"
                              >
                                {u.userName}
                              </label>
                              <p className="text-xs text-muted-foreground">{u.email}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </Card>
                <p className="text-xs text-muted-foreground">
                  {selectedMembers.length} member(s) selected
                </p>
              </div>

              {/* Projects Selection */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <FolderKanban className="h-4 w-4" />
                  Projects
                </Label>
                <Card className="border-2">
                  <ScrollArea className="h-[150px] p-4">
                    {availableProjects.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        No projects available
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {availableProjects.map((p) => (
                          <div
                            key={p.id}
                            className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50"
                          >
                            <Checkbox
                              id={`project-${p.id}`}
                              checked={selectedProjects.includes(p.id)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelectedProjects([...selectedProjects, p.id]);
                                } else {
                                  setSelectedProjects(
                                    selectedProjects.filter((id) => id !== p.id)
                                  );
                                }
                              }}
                            />
                            <div
                              className="w-8 h-8 rounded-lg flex items-center justify-center"
                              style={{ backgroundColor: formData.color + "20" }}
                            >
                              <FolderKanban
                                className="h-4 w-4"
                                style={{ color: formData.color }}
                              />
                            </div>
                            <div className="flex-1">
                              <label
                                htmlFor={`project-${p.id}`}
                                className="text-sm font-medium cursor-pointer"
                              >
                                {p.projectName}
                              </label>
                              {p.description && (
                                <p className="text-xs text-muted-foreground line-clamp-1">
                                  {p.description}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </Card>
                <p className="text-xs text-muted-foreground">
                  {selectedProjects.length} project(s) selected
                </p>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || loadingData}
              className="bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90"
            >
              {saving ? (
                <CuteLoader size="sm" />
              ) : (
                <>
                  {editingGroup ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Update Group
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4 mr-2" />
                      Create Group
                    </>
                  )}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteGroupId} onOpenChange={() => setDeleteGroupId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Group?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The group will be deleted but projects and
              members will not be affected.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? <CuteLoader size="sm" /> : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function ProjectGroupsPage() {
  return (
    <ProtectedRoute requiredRole="Manager">
      <ProjectGroupsContent />
    </ProtectedRoute>
  );
}
