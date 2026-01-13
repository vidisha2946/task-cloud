import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.role !== "Manager") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Task completion by status
    const tasksByStatus = await prisma.task.groupBy({
      by: ["status"],
      _count: { status: true },
    });

    // Task completion by priority
    const tasksByPriority = await prisma.task.groupBy({
      by: ["priority"],
      _count: { priority: true },
    });

    // Tasks per user (workload)
    const tasksByUser = await prisma.user.findMany({
      select: {
        id: true,
        userName: true,
        assignedTasks: {
          select: { status: true },
        },
        taskAssignees: {
          select: {
            task: { select: { status: true } },
          },
        },
      },
    });

    const workloadData = tasksByUser.map((user) => {
      const allTasks = [
        ...user.assignedTasks,
        ...user.taskAssignees.map((ta) => ta.task),
      ];
      const uniqueTasks = [...new Map(allTasks.map((t) => [JSON.stringify(t), t])).values()];

      return {
        userName: user.userName,
        totalTasks: uniqueTasks.length,
        pendingTasks: uniqueTasks.filter((t) => t.status === "Pending").length,
        inProgressTasks: uniqueTasks.filter((t) => t.status === "InProgress").length,
        completedTasks: uniqueTasks.filter((t) => t.status === "Completed").length,
      };
    }).filter((u) => u.totalTasks > 0);

    // Project progress
    const projects = await prisma.project.findMany({
      include: {
        taskLists: {
          include: {
            tasks: { select: { status: true } },
          },
        },
      },
    });

    const projectProgress = projects.map((project) => {
      const allTasks = project.taskLists.flatMap((list) => list.tasks);
      const totalTasks = allTasks.length;
      const completedTasks = allTasks.filter((t) => t.status === "Completed").length;

      return {
        projectName: project.projectName,
        totalTasks,
        completedTasks,
        progress: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
      };
    });

    // Overdue tasks count
    const overdueTasks = await prisma.task.count({
      where: {
        dueDate: { lt: new Date() },
        status: { not: "Completed" },
      },
    });

    // Total stats
    const totalTasks = await prisma.task.count();
    const totalProjects = await prisma.project.count();
    const totalUsers = await prisma.user.count();

    return NextResponse.json({
      tasksByStatus: tasksByStatus.map((t) => ({
        status: t.status,
        count: t._count.status,
      })),
      tasksByPriority: tasksByPriority.map((t) => ({
        priority: t.priority,
        count: t._count.priority,
      })),
      workloadData,
      projectProgress,
      summary: {
        totalTasks,
        totalProjects,
        totalUsers,
        overdueTasks,
      },
    });
  } catch (error) {
    console.error("Reports error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
