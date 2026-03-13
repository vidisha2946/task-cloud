import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { tasks_Status } from "@/generated/prisma/client";

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const isManager = session.role === "Manager";

    // Get task statistics
    const taskStats = await prisma.tasks.groupBy({
      by: ["Status"],
      where: isManager
        ? {}
        : { AssignedTo: session.userId },
      _count: { Status: true },
    });

    const pendingCount = taskStats.find((s: { Status: tasks_Status }) => s.Status === "Pending")?._count.Status || 0;
    const inProgressCount = taskStats.find((s: { Status: tasks_Status }) => s.Status === tasks_Status.In_Progress)?._count.Status || 0;
    const completedCount = taskStats.find((s: { Status: tasks_Status }) => s.Status === "Completed")?._count.Status || 0;
    const totalTasks = pendingCount + inProgressCount + completedCount;

    // Get overdue tasks
    const overdueCount = await prisma.tasks.count({
      where: {
        ...(isManager ? {} : { AssignedTo: session.userId }),
        DueDate: { lt: new Date() },
        Status: { not: "Completed" },
      },
    });

    // Get project count
    const projectCount = await prisma.projects.count({
      where: isManager ? {} : { CreatedBy: session.userId },
    });

    // Get recent tasks
    const recentTasks = await prisma.tasks.findMany({
      where: isManager ? {} : { AssignedTo: session.userId },
      include: {
        users: { select: { UserName: true } },
        tasklists: {
          include: {
            projects: { select: { ProjectName: true } },
          },
        },
      },
      orderBy: { CreatedAt: "desc" },
      take: 5,
    });

    // Get recent activity (task history)
    const recentActivity = await prisma.taskhistory.findMany({
      include: {
        users: { select: { UserName: true } },
        tasks: { select: { Title: true } },
      },
      orderBy: { ChangeTime: "desc" },
      take: 10,
    });

    return NextResponse.json({
      stats: {
        totalTasks,
        pendingCount,
        inProgressCount,
        completedCount,
        overdueCount,
        projectCount,
      },
      recentTasks,
      recentActivity,
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
