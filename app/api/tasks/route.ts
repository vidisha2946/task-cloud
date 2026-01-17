import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { createNotification } from "@/lib/notifications";
import { sendPushNotification } from "@/lib/push-notifications";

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

    const isManager = session.role === "Manager";

    const where: Record<string, unknown> = {};

    if (projectId) {
      where.tasklists = { ProjectID: parseInt(projectId) };
    }

    if (status) {
      where.Status = status;
    }

    if (priority) {
      where.Priority = priority;
    }

    if (assignedTo) {
      where.AssignedTo = parseInt(assignedTo);
    }

    if (myTasks || !isManager) {
      where.AssignedTo = session.userId;
    }

    if (search) {
      where.OR = [
        { Title: { contains: search } },
        { Description: { contains: search } },
        { users: { UserName: { contains: search } } },
        { tasklists: { projects: { ProjectName: { contains: search } } } },
        { tasklists: { ListName: { contains: search } } },
        { Priority: { contains: search } },
        { Status: { contains: search } },
      ];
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

    return NextResponse.json(tasksData);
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

    const { listId, title, description, priority, dueDate, assigneeIds } =
      await request.json();

    if (!listId || !title) {
      return NextResponse.json(
        { error: "List ID and title are required" },
        { status: 400 }
      );
    }

    const task = await prisma.tasks.create({
      data: {
        ListID: listId,
        Title: title,
        Description: description,
        Priority: priority || "Medium",
        Status: "Pending",
        DueDate: dueDate ? new Date(dueDate) : null,
        AssignedTo: assigneeIds?.[0] || null,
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

    // Notify assignee if task is assigned to someone else
    const assigneeId = assigneeIds?.[0];
    if (assigneeId && assigneeId !== session.userId) {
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
