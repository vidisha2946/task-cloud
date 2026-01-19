"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Users, UserCog, User } from "lucide-react";

export default function SelectRolePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const handleSelectRole = async (role: string) => {
    setSelectedRole(role);
    setLoading(true);

    try {
      const response = await fetch("/api/auth/set-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });

      if (response.ok) {
        router.push("/dashboard");
        router.refresh();
      } else {
        const data = await response.json();
        console.error("Failed to set role:", data.error);
        setLoading(false);
        setSelectedRole(null);
      }
    } catch (error) {
      console.error("Failed to set role:", error);
      setLoading(false);
      setSelectedRole(null);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Welcome to TaskCloud</h1>
          <p className="text-muted-foreground">
            Please select your role to continue
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Manager Card */}
          <Card
            className={`cursor-pointer transition-all hover:shadow-lg hover:border-primary ${
              selectedRole === "Manager" ? "border-primary ring-2 ring-primary" : ""
            }`}
            onClick={() => !loading && handleSelectRole("Manager")}
          >
            <CardHeader className="text-center pb-2">
              <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <UserCog className="h-8 w-8 text-primary" />
              </div>
              <CardTitle className="text-xl">Manager</CardTitle>
              <CardDescription>
                Lead teams and manage projects
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <ul className="text-sm text-muted-foreground space-y-2 text-left">
                <li>• Create and manage projects</li>
                <li>• Assign tasks to team members</li>
                <li>• View all team tasks and progress</li>
                <li>• Manage task lists and workflows</li>
              </ul>
              <Button
                className="w-full mt-6"
                disabled={loading}
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectRole("Manager");
                }}
              >
                {loading && selectedRole === "Manager" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Setting up...
                  </>
                ) : (
                  "Continue as Manager"
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Employee Card */}
          <Card
            className={`cursor-pointer transition-all hover:shadow-lg hover:border-primary ${
              selectedRole === "Employee" ? "border-primary ring-2 ring-primary" : ""
            }`}
            onClick={() => !loading && handleSelectRole("Employee")}
          >
            <CardHeader className="text-center pb-2">
              <div className="mx-auto w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center mb-4">
                <Users className="h-8 w-8 text-blue-500" />
              </div>
              <CardTitle className="text-xl">Employee</CardTitle>
              <CardDescription>
                Work on assigned tasks
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <ul className="text-sm text-muted-foreground space-y-2 text-left">
                <li>• View and complete assigned tasks</li>
                <li>• Track your own task progress</li>
                <li>• Add comments and updates</li>
                <li>• Create personal private tasks</li>
              </ul>
              <Button
                className="w-full mt-6"
                variant="outline"
                disabled={loading}
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectRole("Employee");
                }}
              >
                {loading && selectedRole === "Employee" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Setting up...
                  </>
                ) : (
                  "Continue as Employee"
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Personal Use Card */}
          <Card
            className={`cursor-pointer transition-all hover:shadow-lg hover:border-green-500 ${
              selectedRole === "PersonalUse" ? "border-green-500 ring-2 ring-green-500" : ""
            }`}
            onClick={() => !loading && handleSelectRole("PersonalUse")}
          >
            <CardHeader className="text-center pb-2">
              <div className="mx-auto w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mb-4">
                <User className="h-8 w-8 text-green-500" />
              </div>
              <CardTitle className="text-xl">Personal Use</CardTitle>
              <CardDescription>
                Manage your own tasks
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <ul className="text-sm text-muted-foreground space-y-2 text-left">
                <li>• Create personal task categories</li>
                <li>• Manage your own to-do lists</li>
                <li>• Set reminders and due dates</li>
                <li>• Track personal goals and habits</li>
              </ul>
              <Button
                className="w-full mt-6 bg-green-500 hover:bg-green-600"
                disabled={loading}
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectRole("PersonalUse");
                }}
              >
                {loading && selectedRole === "PersonalUse" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Setting up...
                  </>
                ) : (
                  "Continue for Personal Use"
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        <p className="text-center text-sm text-muted-foreground mt-8">
          You can contact your administrator if you need to change your role later.
        </p>
      </div>
    </div>
  );
}
