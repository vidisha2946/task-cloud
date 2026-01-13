import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const isManager = session.role === "Manager";

    // Get task statistics
    const taskStats = await prisma.task.groupBy({
      by: ["status"],
      where: isManager
        ? {}
        : {
            OR: [
              { assignedTo: session.userId },
              { taskAssignees: { some: { userId: session.userId } } },
            ],
          },
      _count: { status: true },
    });

    const pendingCount = taskStats.find((s) => s.status === "Pending")?._count.status || 0;
    const inProgressCount = taskStats.find((s) => s.status === "InProgress")?._count.status || 0;
    const completedCount = taskStats.find((s) => s.status === "Completed")?._count.status || 0;
    const totalTasks = pendingCount + inProgressCount + completedCount;

    // Get overdue tasks
    const overdueCount = await prisma.task.count({
      where: {
        ...(isManager
          ? {}
          : {
              OR: [
                { assignedTo: session.userId },
                { taskAssignees: { some: { userId: session.userId } } },
              ],
            }),
        dueDate: { lt: new Date() },
        status: { not: "Completed" },
      },
    });

    // Get project count
    const projectCount = await prisma.project.count({
      where: isManager ? {} : { createdBy: session.userId },
    });

    // Get recent tasks
    const recentTasks = await prisma.task.findMany({
      where: isManager
        ? {}
        : {
            OR: [
              { assignedTo: session.userId },
              { taskAssignees: { some: { userId: session.userId } } },
            ],
          },
      include: {
        assignee: { select: { userName: true } },
        taskList: {
          include: {
            project: { select: { projectName: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    });

    // Get recent activity (task history)
    const recentActivity = await prisma.taskHistory.findMany({
      include: {
        user: { select: { userName: true } },
        task: { select: { title: true } },
      },
      orderBy: { changeTime: "desc" },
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
