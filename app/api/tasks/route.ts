import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { createNotification } from "@/lib/notifications";
import { sendPushNotification } from "@/lib/push-notifications";

// Helper to convert status string to Prisma enum value
const statusToPrisma = (status: string): string => {
  if (status === "In Progress") return "In_Progress";
  return status;
};

// Helper to convert Prisma enum value to display string
const statusToDisplay = (status: string): string => {
  if (status === "In_Progress") return "In Progress";
  return status;
};

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("projectId");
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const assignedTo = searchParams.get("assignedTo");
    const search = searchParams.get("search");
    const myTasks = searchParams.get("myTasks") === "true";
    const privateOnly = searchParams.get("privateOnly") === "true";

    const isManager = session.role === "Manager";
    const isPersonalUse = session.role === "PersonalUse";

    const where: Record<string, unknown> = {};

    // If fetching private tasks only (My Tasks page - personal tasks)
    if (privateOnly) {
      where.IsPrivate = true;
      where.CreatedBy = session.userId;
    } else if (projectId) {
      // For PersonalUse, only show tasks from their own projects
      if (isPersonalUse) {
        where.tasklists = {
          ProjectID: parseInt(projectId),
          projects: { CreatedBy: session.userId }
        };
      } else if (!isManager) {
        // Employees only see tasks assigned to them within a project
        where.tasklists = { ProjectID: parseInt(projectId) };
        where.AssignedTo = session.userId;
      } else {
        // Managers see all tasks in a project
        where.tasklists = { ProjectID: parseInt(projectId) };
      }
      where.IsPrivate = false; // Only show non-private tasks in projects
    } else if (myTasks) {
      // Show tasks assigned to current user (non-private) OR private tasks created by user
      where.OR = [
        { AssignedTo: session.userId, IsPrivate: false },
        { CreatedBy: session.userId, IsPrivate: true },
      ];
    } else if (isPersonalUse) {
      // PersonalUse users see only tasks they created or are assigned to
      where.OR = [
        { CreatedBy: session.userId },
        { AssignedTo: session.userId },
      ];
    } else if (!isManager) {
      // Employees only see their assigned tasks (non-private)
      where.AssignedTo = session.userId;
      where.IsPrivate = false;
    } else {
      // Managers see all non-private tasks
      where.IsPrivate = false;
    }

    if (status) {
      where.Status = statusToPrisma(status);
    }

    if (priority) {
      where.Priority = priority;
    }

    if (assignedTo && !privateOnly) {
      where.AssignedTo = parseInt(assignedTo);
    }

    if (search) {
      // Wrap existing where in AND with search OR
      const searchCondition = {
        OR: [
          { Title: { contains: search } },
          { Description: { contains: search } },
        ],
      };
      if (where.OR) {
        where.AND = [{ OR: where.OR }, searchCondition];
        delete where.OR;
      } else {
        where.OR = searchCondition.OR;
      }
    }

    const tasksData = await prisma.tasks.findMany({
      where,
      include: {
        users: { select: { UserID: true, UserName: true } },
        tasklists: {
          include: { projects: { select: { ProjectID: true, ProjectName: true } } },
        },
        _count: { select: { taskcomments: true } },
      },
      orderBy: { CreatedAt: "desc" },
    });

    // Format response for frontend compatibility
    const formattedTasks = tasksData.map((task) => ({
      id: task.TaskID,
      title: task.Title,
      description: task.Description,
      priority: task.Priority,
      status: statusToDisplay(task.Status),
      dueDate: task.DueDate,
      assignee: task.users ? { id: task.users.UserID, userName: task.users.UserName } : null,
      taskList: task.tasklists ? {
        project: task.tasklists.projects ? {
          id: task.tasklists.projects.ProjectID,
          projectName: task.tasklists.projects.ProjectName,
        } : null
      } : null,
      _count: task._count,
    }));

    return NextResponse.json(formattedTasks);
  } catch (error) {
    console.error("Get tasks error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Employees cannot create tasks
    if (session.role === "Employee") {
      return NextResponse.json(
        { error: "Employees are not allowed to create tasks" },
        { status: 403 }
      );
    }

    const { listId, title, description, priority, dueDate, assigneeIds, isPrivate } =
      await request.json();

    // For private tasks, listId is not required
    if (!isPrivate && !listId) {
      return NextResponse.json(
        { error: "List ID is required for project tasks" },
        { status: 400 }
      );
    }

    if (!title) {
      return NextResponse.json(
        { error: "Title is required" },
        { status: 400 }
      );
    }

    const task = await prisma.tasks.create({
      data: {
        ListID: isPrivate ? null : listId,
        Title: title,
        Description: description,
        Priority: priority || "Medium",
        Status: "Pending",
        DueDate: dueDate ? new Date(dueDate) : null,
        AssignedTo: isPrivate ? session.userId : (assigneeIds?.[0] || null),
        CreatedBy: session.userId,
        IsPrivate: isPrivate || false,
      },
    });

    // Log task creation in history
    await prisma.taskhistory.create({
      data: {
        TaskID: task.TaskID,
        ChangedBy: session.userId,
        ChangeType: "Created",
      },
    });

    // Notify assignee if task is assigned to someone else (only for non-private tasks)
    const assigneeId = assigneeIds?.[0];
    if (!isPrivate && assigneeId && assigneeId !== session.userId) {
      await createNotification({
        userId: assigneeId,
        type: "TASK_ASSIGNED",
        title: "New Task Assigned",
        message: `You have been assigned to "${title}"`,
        relatedId: task.TaskID,
        relatedType: "task",
      });
      sendPushNotification(assigneeId, {
        title: "New Task Assigned",
        message: `You have been assigned to "${title}"`,
        url: `/my-tasks?taskId=${task.TaskID}`,
        notificationId: task.TaskID,
      });
    }

    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    console.error("Create task error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
