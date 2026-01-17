"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useAuth } from "@/components/auth-provider";
import { usePushNotifications } from "@/lib/use-push-notifications";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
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
  Sun,
  Moon,
  Monitor,
  Check,
  Trash2,
  AlertTriangle,
  Loader2,
  Bell,
  BellOff,
  Mail,
  MessageSquare,
  ClipboardList,
  FolderOpen,
  Settings,
  Palette,
  Shield,
  Sparkles,
} from "lucide-react";

interface NotificationPreferences {
  EmailNotifications: boolean;
  PushNotifications: boolean;
  TaskAssigned: boolean;
  TaskUpdated: boolean;
  TaskCommented: boolean;
  ProjectUpdated: boolean;
}

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  // Notification preferences state
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    EmailNotifications: true,
    PushNotifications: true,
    TaskAssigned: true,
    TaskUpdated: true,
    TaskCommented: true,
    ProjectUpdated: true,
  });
  const [loadingPrefs, setLoadingPrefs] = useState(true);
  const [savingPrefs, setSavingPrefs] = useState(false);

  // Push notifications
  const {
    isSupported: pushSupported,
    isSubscribed: pushSubscribed,
    isLoading: pushLoading,
    permission: pushPermission,
    subscribe: subscribeToPush,
    unsubscribe: unsubscribeFromPush,
  } = usePushNotifications();

  const themes = [
    { value: "light", label: "Light", icon: Sun, gradient: "from-amber-400 to-orange-400" },
    { value: "dark", label: "Dark", icon: Moon, gradient: "from-indigo-500 to-purple-500" },
    { value: "system", label: "System", icon: Monitor, gradient: "from-gray-400 to-slate-500" },
  ];

  // Fetch notification preferences
  useEffect(() => {
    const fetchPreferences = async () => {
      try {
        const response = await fetch("/api/notifications/preferences");
        if (response.ok) {
          const data = await response.json();
          setPreferences({
            EmailNotifications: data.EmailNotifications,
            PushNotifications: data.PushNotifications,
            TaskAssigned: data.TaskAssigned,
            TaskUpdated: data.TaskUpdated,
            TaskCommented: data.TaskCommented,
            ProjectUpdated: data.ProjectUpdated,
          });
        }
      } catch (err) {
        console.error("Failed to fetch preferences:", err);
      } finally {
        setLoadingPrefs(false);
      }
    };

    fetchPreferences();
  }, []);

  const updatePreference = async (key: keyof NotificationPreferences, value: boolean) => {
    const newPreferences = { ...preferences, [key]: value };
    setPreferences(newPreferences);
    setSavingPrefs(true);

    try {
      await fetch("/api/notifications/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [key]: value }),
      });
    } catch (err) {
      console.error("Failed to update preference:", err);
      // Revert on error
      setPreferences(preferences);
    } finally {
      setSavingPrefs(false);
    }
  };

  const handlePushToggle = async () => {
    if (pushSubscribed) {
      await unsubscribeFromPush();
      updatePreference("PushNotifications", false);
    } else {
      const success = await subscribeToPush();
      if (success) {
        updatePreference("PushNotifications", true);
      }
    }
  };

  const handleDeleteAccount = async () => {
    if (confirmText !== "DELETE") {
      setError("Please type DELETE to confirm");
      return;
    }

    setDeleting(true);
    setError("");

    try {
      const response = await fetch("/api/auth/delete-account", {
        method: "DELETE",
      });

      if (response.ok) {
        router.push("/login");
      } else {
        const data = await response.json();
        setError(data.error || "Failed to delete account");
      }
    } catch {
      setError("An error occurred while deleting your account");
    } finally {
      setDeleting(false);
    }
  };

  const notificationTypes = [
    {
      key: "TaskAssigned" as const,
      icon: ClipboardList,
      title: "Task Assigned",
      description: "When a task is assigned to you",
      color: "text-blue-500",
    },
    {
      key: "TaskUpdated" as const,
      icon: ClipboardList,
      title: "Task Updated",
      description: "When a task you're involved with is updated",
      color: "text-green-500",
    },
    {
      key: "TaskCommented" as const,
      icon: MessageSquare,
      title: "Comments",
      description: "When someone comments on your task",
      color: "text-purple-500",
    },
    {
      key: "ProjectUpdated" as const,
      icon: FolderOpen,
      title: "Project Updates",
      description: "When projects you're part of are updated",
      color: "text-orange-500",
    },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-4xl">
        {/* Header Section */}
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-purple-500/20 to-pink-500/20 rounded-3xl blur-3xl opacity-50" />

          <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-primary/10 via-background to-purple-500/10 shadow-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-primary/20 to-transparent rounded-full blur-3xl" />

            <CardContent className="relative p-8 md:p-12">
              <div className="flex items-center gap-6">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary to-purple-500 rounded-2xl blur-lg opacity-50" />
                  <div className="relative p-4 rounded-2xl bg-gradient-to-br from-primary via-purple-500 to-pink-500 shadow-xl">
                    <Settings className="h-10 w-10 text-white" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 bg-background rounded-full p-1.5 shadow-lg">
                    <Sparkles className="h-4 w-4 text-primary" />
                  </div>
                </div>
                <div>
                  <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
                    Settings
                  </h1>
                  <p className="text-lg text-muted-foreground mt-1">
                    Customize your TaskCloud experience
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Settings Grid */}
        <div className="grid gap-6">
          {/* Appearance Card */}
          <Card className="group hover:shadow-xl transition-all duration-300 border-0 shadow-lg bg-gradient-to-br from-background to-muted/30">
            <CardContent className="p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20">
                  <Palette className="h-5 w-5 text-amber-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Appearance</h3>
                  <p className="text-sm text-muted-foreground">Customize how TaskCloud looks</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {themes.map((t) => {
                  const Icon = t.icon;
                  const isSelected = theme === t.value;
                  return (
                    <button
                      key={t.value}
                      onClick={() => setTheme(t.value)}
                      className={`relative group/theme flex flex-col items-center gap-3 p-6 rounded-2xl transition-all duration-300 ${
                        isSelected
                          ? "bg-gradient-to-br from-primary/20 to-purple-500/20 ring-2 ring-primary shadow-lg scale-[1.02]"
                          : "bg-muted/50 hover:bg-muted/80 hover:scale-[1.02]"
                      }`}
                    >
                      <div
                        className={`p-4 rounded-xl transition-all duration-300 ${
                          isSelected
                            ? `bg-gradient-to-br ${t.gradient} shadow-lg`
                            : "bg-background shadow-sm group-hover/theme:shadow-md"
                        }`}
                      >
                        <Icon
                          className={`h-6 w-6 transition-colors ${
                            isSelected ? "text-white" : "text-muted-foreground"
                          }`}
                        />
                      </div>
                      <span
                        className={`font-medium ${
                          isSelected ? "text-foreground" : "text-muted-foreground"
                        }`}
                      >
                        {t.label}
                      </span>
                      {isSelected && (
                        <div className="absolute top-3 right-3 p-1 rounded-full bg-primary text-primary-foreground">
                          <Check className="h-3 w-3" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Notifications Card */}
          <Card className="group hover:shadow-xl transition-all duration-300 border-0 shadow-lg bg-gradient-to-br from-background to-muted/30">
            <CardContent className="p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20">
                  <Bell className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Notifications</h3>
                  <p className="text-sm text-muted-foreground">Configure how you receive updates</p>
                </div>
              </div>

              {loadingPrefs ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Delivery Methods */}
                  <div className="space-y-4">
                    <Label className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                      Delivery Methods
                    </Label>

                    <div className="grid md:grid-cols-2 gap-4">
                      {/* Push Notifications */}
                      <div
                        className={`flex items-center justify-between p-5 rounded-2xl transition-all duration-300 ${
                          pushSubscribed
                            ? "bg-gradient-to-br from-primary/10 to-purple-500/10 ring-1 ring-primary/20"
                            : "bg-muted/50"
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div
                            className={`p-3 rounded-xl ${
                              pushSubscribed
                                ? "bg-gradient-to-br from-primary to-purple-500 text-white"
                                : "bg-background shadow-sm"
                            }`}
                          >
                            {pushSubscribed ? (
                              <Bell className="h-5 w-5" />
                            ) : (
                              <BellOff className="h-5 w-5 text-muted-foreground" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium">Push</p>
                            <p className="text-xs text-muted-foreground">
                              {!pushSupported
                                ? "Not supported"
                                : pushPermission === "denied"
                                ? "Blocked"
                                : pushSubscribed
                                ? "Active"
                                : "Off"}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant={pushSubscribed ? "outline" : "default"}
                          size="sm"
                          disabled={!pushSupported || pushPermission === "denied" || pushLoading}
                          onClick={handlePushToggle}
                          className="rounded-xl"
                        >
                          {pushLoading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : pushSubscribed ? (
                            "Off"
                          ) : (
                            "On"
                          )}
                        </Button>
                      </div>

                      {/* Email Notifications */}
                      <div
                        className={`flex items-center justify-between p-5 rounded-2xl transition-all duration-300 ${
                          preferences.EmailNotifications
                            ? "bg-gradient-to-br from-green-500/10 to-emerald-500/10 ring-1 ring-green-500/20"
                            : "bg-muted/50"
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div
                            className={`p-3 rounded-xl ${
                              preferences.EmailNotifications
                                ? "bg-gradient-to-br from-green-500 to-emerald-500 text-white"
                                : "bg-background shadow-sm"
                            }`}
                          >
                            <Mail
                              className={`h-5 w-5 ${
                                preferences.EmailNotifications ? "" : "text-muted-foreground"
                              }`}
                            />
                          </div>
                          <div>
                            <p className="font-medium">Email</p>
                            <p className="text-xs text-muted-foreground">
                              {preferences.EmailNotifications ? "Active" : "Off"}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant={preferences.EmailNotifications ? "outline" : "default"}
                          size="sm"
                          disabled={savingPrefs}
                          onClick={() =>
                            updatePreference("EmailNotifications", !preferences.EmailNotifications)
                          }
                          className="rounded-xl"
                        >
                          {preferences.EmailNotifications ? "Off" : "On"}
                        </Button>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Notification Types */}
                  <div className="space-y-4">
                    <Label className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                      Notification Types
                    </Label>

                    <div className="grid md:grid-cols-2 gap-3">
                      {notificationTypes.map((type) => {
                        const Icon = type.icon;
                        const isEnabled = preferences[type.key];
                        return (
                          <button
                            key={type.key}
                            onClick={() => updatePreference(type.key, !isEnabled)}
                            className={`flex items-center gap-4 p-4 rounded-xl text-left transition-all duration-300 ${
                              isEnabled
                                ? "bg-muted/70 ring-1 ring-primary/20"
                                : "bg-muted/30 opacity-60 hover:opacity-100"
                            }`}
                          >
                            <div
                              className={`p-2.5 rounded-lg ${
                                isEnabled ? "bg-background shadow-sm" : "bg-muted"
                              }`}
                            >
                              <Icon className={`h-4 w-4 ${isEnabled ? type.color : "text-muted-foreground"}`} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium">{type.title}</p>
                              <p className="text-xs text-muted-foreground truncate">{type.description}</p>
                            </div>
                            <div
                              className={`p-1.5 rounded-full transition-colors ${
                                isEnabled ? "bg-primary text-primary-foreground" : "bg-muted"
                              }`}
                            >
                              {isEnabled ? (
                                <Check className="h-3 w-3" />
                              ) : (
                                <BellOff className="h-3 w-3 text-muted-foreground" />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Danger Zone Card */}
          <Card className="border-0 shadow-lg bg-gradient-to-br from-red-500/5 to-orange-500/5 ring-1 ring-destructive/20">
            <CardContent className="p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 rounded-xl bg-gradient-to-br from-red-500/20 to-orange-500/20">
                  <Shield className="h-5 w-5 text-destructive" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-destructive">Danger Zone</h3>
                  <p className="text-sm text-muted-foreground">Irreversible actions</p>
                </div>
              </div>

              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-2xl bg-destructive/5 ring-1 ring-destructive/10">
                <div>
                  <p className="font-medium">Delete Account</p>
                  <p className="text-sm text-muted-foreground">
                    Permanently delete your account and all data
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Logged in as: <span className="font-medium">{user?.email}</span>
                  </p>
                </div>
                <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="destructive" className="gap-2 rounded-xl shadow-lg">
                      <Trash2 className="h-4 w-4" />
                      Delete Account
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2 text-destructive">
                        <AlertTriangle className="h-5 w-5" />
                        Delete Account
                      </DialogTitle>
                      <DialogDescription asChild>
                        <div className="space-y-3 pt-2 text-sm text-muted-foreground">
                          <p>
                            This action cannot be undone. This will permanently delete your account
                            and remove all your data from our servers.
                          </p>
                          <p className="font-medium text-foreground">The following will be deleted:</p>
                          <ul className="list-disc list-inside text-sm space-y-1">
                            <li>Your profile information</li>
                            <li>All tasks assigned to you</li>
                            <li>All your comments</li>
                            <li>All your activity history</li>
                          </ul>
                        </div>
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="confirm" className="text-sm font-medium">
                          Type{" "}
                          <span className="font-mono font-bold text-destructive">DELETE</span> to
                          confirm
                        </Label>
                        <Input
                          id="confirm"
                          value={confirmText}
                          onChange={(e) => setConfirmText(e.target.value)}
                          placeholder="Type DELETE here"
                          className="font-mono"
                        />
                      </div>
                      {error && (
                        <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-lg">
                          {error}
                        </p>
                      )}
                    </div>
                    <DialogFooter className="gap-2 sm:gap-0">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setDeleteDialogOpen(false);
                          setConfirmText("");
                          setError("");
                        }}
                        disabled={deleting}
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={handleDeleteAccount}
                        disabled={confirmText !== "DELETE" || deleting}
                        className="gap-2"
                      >
                        {deleting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Deleting...
                          </>
                        ) : (
                          <>
                            <Trash2 className="h-4 w-4" />
                            Delete My Account
                          </>
                        )}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
