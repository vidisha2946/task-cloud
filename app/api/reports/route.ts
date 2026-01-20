import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { tasks_Status, tasks_Priority, users, tasks, projects, tasklists } from "@/generated/prisma/client";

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
    const tasksByStatus = await prisma.tasks.groupBy({
      by: ["Status"],
      _count: { Status: true },
    });

    // Task completion by priority
    const tasksByPriority = await prisma.tasks.groupBy({
      by: ["Priority"],
      _count: { Priority: true },
    });

    // Tasks per user (workload)
    const usersData = await prisma.users.findMany({
      select: {
        UserID: true,
        UserName: true,
        assignedTasks: {
          select: { Status: true },
        },
      },
    });

    type UserWithTasks = {
      UserID: number;
      UserName: string;
      assignedTasks: { Status: tasks_Status }[];
    };

    const workloadData = usersData.map((user: UserWithTasks) => {
      const allTasks = user.assignedTasks;

      return {
        userName: user.UserName,
        totalTasks: allTasks.length,
        pendingTasks: allTasks.filter((t) => t.Status === tasks_Status.Pending).length,
        inProgressTasks: allTasks.filter((t) => t.Status === tasks_Status.In_Progress).length,
        completedTasks: allTasks.filter((t) => t.Status === tasks_Status.Completed).length,
      };
    }).filter((u: { totalTasks: number }) => u.totalTasks > 0);

    // Project progress
    const projectsData = await prisma.projects.findMany({
      include: {
        tasklists: {
          include: {
            tasks: { select: { Status: true } },
          },
        },
      },
    });

    type ProjectWithTasks = projects & {
      tasklists: (tasklists & { tasks: { Status: tasks_Status }[] })[];
    };

    const projectProgress = projectsData.map((project: ProjectWithTasks) => {
      const allTasks = project.tasklists.flatMap((list: tasklists & { tasks: { Status: tasks_Status }[] }) => list.tasks);
      const totalTasks = allTasks.length;
      const completedTasks = allTasks.filter((t: { Status: tasks_Status }) => t.Status === "Completed").length;

      return {
        projectName: project.ProjectName,
        totalTasks,
        completedTasks,
        progress: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
      };
    });

    // Overdue tasks count
    const overdueTasks = await prisma.tasks.count({
      where: {
        DueDate: { lt: new Date() },
        Status: { not: "Completed" },
      },
    });

    // Total stats
    const totalTasks = await prisma.tasks.count();
    const totalProjects = await prisma.projects.count();
    const totalUsers = await prisma.users.count();

    return NextResponse.json({
      tasksByStatus: tasksByStatus.map((t: { Status: tasks_Status; _count: { Status: number } }) => ({
        status: t.Status,
        count: t._count.Status,
      })),
      tasksByPriority: tasksByPriority.map((t: { Priority: tasks_Priority; _count: { Priority: number } }) => ({
        priority: t.Priority,
        count: t._count.Priority,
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
