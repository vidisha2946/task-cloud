import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { tasks_Status } from "@/generated/prisma/client";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.role !== "Manager") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const userId = parseInt(id);

    // Get user with their tasks and role
    const user = await prisma.users.findUnique({
      where: { UserID: userId },
      include: {
        userroles: {
          include: {
            roles: true,
          },
        },
        assignedTasks: {
          where: { IsPrivate: false },
          include: {
            tasklists: {
              include: {
                projects: {
                  select: { ProjectID: true, ProjectName: true },
                },
              },
            },
          },
          orderBy: { CreatedAt: "desc" },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Calculate task stats
    const tasks = user.assignedTasks;
    const stats = {
      totalTasks: tasks.length,
      pendingTasks: tasks.filter((t) => t.Status === tasks_Status.Pending).length,
      inProgressTasks: tasks.filter((t) => t.Status === tasks_Status.In_Progress).length,
      completedTasks: tasks.filter((t) => t.Status === tasks_Status.Completed).length,
    };

    // Get unique projects with task counts
    const projectMap = new Map<number, { id: number; name: string; taskCount: number }>();
    tasks.forEach((task) => {
      if (task.tasklists?.projects) {
        const projectId = task.tasklists.projects.ProjectID;
        const existing = projectMap.get(projectId);
        if (existing) {
          existing.taskCount++;
        } else {
          projectMap.set(projectId, {
            id: projectId,
            name: task.tasklists.projects.ProjectName,
            taskCount: 1,
          });
        }
      }
    });

    // Format tasks for response
    const formattedTasks = tasks.map((task) => ({
      id: task.TaskID,
      title: task.Title,
      description: task.Description,
      priority: task.Priority,
      status: task.Status,
      dueDate: task.DueDate,
      projectName: task.tasklists?.projects?.ProjectName || null,
    }));

    // Get role name
    const roleName = user.userroles[0]?.roles?.RoleName || "Employee";

    return NextResponse.json({
      id: user.UserID,
      userName: user.UserName,
      email: user.Email,
      role: roleName,
      createdAt: user.CreatedAt,
      stats,
      tasks: formattedTasks,
      projects: Array.from(projectMap.values()),
    });
  } catch (error) {
    console.error("Get user details error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
