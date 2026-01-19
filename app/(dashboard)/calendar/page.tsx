"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/auth-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Loader2,
  CheckCircle2,
  Circle,
  Clock,
  Star,
} from "lucide-react";

interface PersonalTask {
  TaskID: number;
  Title: string;
  Description: string | null;
  Priority: "Low" | "Medium" | "High" | "Urgent";
  Status: "Pending" | "In_Progress" | "Completed" | "Archived";
  DueDate: string | null;
  CreatedAt: string;
}

const priorityColors = {
  Low: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  Medium: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  High: "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300",
  Urgent: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
};

const statusIcons = {
  Pending: Circle,
  In_Progress: Clock,
  Completed: CheckCircle2,
  Archived: CheckCircle2,
};

export default function CalendarPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<PersonalTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await fetch("/api/personal-tasks");
      if (response.ok) {
        const data = await response.json();
        setTasks(data.tasks || []);
      }
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();

    return { daysInMonth, startingDay };
  };

  const getTasksForDate = (day: number) => {
    const dateStr = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      day
    ).toISOString().split("T")[0];

    return tasks.filter((task) => {
      if (!task.DueDate) return false;
      return task.DueDate.split("T")[0] === dateStr;
    });
  };

  const { daysInMonth, startingDay } = getDaysInMonth(currentDate);

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const today = new Date();
  const isCurrentMonth =
    today.getMonth() === currentDate.getMonth() &&
    today.getFullYear() === currentDate.getFullYear();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // Get upcoming tasks (next 7 days)
  const upcomingTasks = tasks
    .filter((task) => {
      if (!task.DueDate || task.Status === "Completed") return false;
      const dueDate = new Date(task.DueDate);
      const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const weekFromNow = new Date(todayStart);
      weekFromNow.setDate(weekFromNow.getDate() + 7);
      return dueDate >= todayStart && dueDate <= weekFromNow;
    })
    .sort((a, b) => new Date(a.DueDate!).getTime() - new Date(b.DueDate!).getTime());

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Purple Theme */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-purple-500/10 to-violet-500/10 p-6 border border-purple-200/50">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="relative space-y-1">
          <div className="flex items-center gap-2">
            <Star className="h-5 w-5 text-primary" />
            <span className="text-sm font-medium text-primary">Personal Space</span>
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-violet-600 bg-clip-text text-transparent">
            Calendar
          </h1>
          <p className="text-muted-foreground">View your tasks by due date</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <Card className="lg:col-span-2 border-purple-100">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl text-purple-700">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" onClick={prevMonth} className="border-purple-200 hover:bg-purple-50">
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentDate(new Date())}
                  className="border-purple-200 hover:bg-purple-50 text-purple-700"
                >
                  Today
                </Button>
                <Button variant="outline" size="icon" onClick={nextMonth} className="border-purple-200 hover:bg-purple-50">
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <div className="grid grid-cols-7 gap-1">
                {/* Day headers */}
                {dayNames.map((day) => (
                  <div
                    key={day}
                    className="text-center text-sm font-medium text-muted-foreground py-2"
                  >
                    {day}
                  </div>
                ))}

                {/* Empty cells for starting day */}
                {Array.from({ length: startingDay }).map((_, index) => (
                  <div key={`empty-${index}`} className="aspect-square" />
                ))}

                {/* Calendar days */}
                {Array.from({ length: daysInMonth }).map((_, index) => {
                  const day = index + 1;
                  const dayTasks = getTasksForDate(day);
                  const isToday = isCurrentMonth && today.getDate() === day;

                  return (
                    <div
                      key={day}
                      className={`aspect-square p-1 border rounded-lg transition-colors ${
                        isToday
                          ? "bg-primary/10 border-primary"
                          : "border-border hover:bg-muted/50"
                      }`}
                    >
                      <div
                        className={`text-sm font-medium mb-1 ${
                          isToday ? "text-primary" : ""
                        }`}
                      >
                        {day}
                      </div>
                      <div className="space-y-0.5">
                        {dayTasks.slice(0, 2).map((task) => (
                          <div
                            key={task.TaskID}
                            className={`text-xs truncate px-1 py-0.5 rounded ${
                              task.Status === "Completed"
                                ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 line-through"
                                : priorityColors[task.Priority]
                            }`}
                            title={task.Title}
                          >
                            {task.Title}
                          </div>
                        ))}
                        {dayTasks.length > 2 && (
                          <div className="text-xs text-muted-foreground px-1">
                            +{dayTasks.length - 2} more
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Tasks */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5" />
              Upcoming Tasks
            </CardTitle>
            <CardDescription>Tasks due in the next 7 days</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : upcomingTasks.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CalendarIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No upcoming tasks</p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingTasks.map((task) => {
                  const StatusIcon = statusIcons[task.Status];
                  const dueDate = new Date(task.DueDate!);
                  const isOverdue = dueDate < new Date(today.getFullYear(), today.getMonth(), today.getDate());

                  return (
                    <div
                      key={task.TaskID}
                      className="flex items-start gap-3 p-3 rounded-lg bg-muted/50"
                    >
                      <StatusIcon
                        className={`h-5 w-5 mt-0.5 flex-shrink-0 ${
                          task.Status === "Completed"
                            ? "text-green-500"
                            : task.Status === "In_Progress"
                            ? "text-blue-500"
                            : "text-muted-foreground"
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <p
                          className={`font-medium text-sm ${
                            task.Status === "Completed"
                              ? "line-through text-muted-foreground"
                              : ""
                          }`}
                        >
                          {task.Title}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span
                            className={`text-xs ${
                              isOverdue
                                ? "text-red-500"
                                : "text-muted-foreground"
                            }`}
                          >
                            {dueDate.toLocaleDateString("en-US", {
                              weekday: "short",
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                          <Badge className={priorityColors[task.Priority]} variant="secondary">
                            {task.Priority}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
