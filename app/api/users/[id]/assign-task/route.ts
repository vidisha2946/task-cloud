import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { createNotification } from "@/lib/notifications";
import { sendPushNotification } from "@/lib/push-notifications";

// Assign a task to a user
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    const { id } = await params;
    const userId = parseInt(id);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Only managers can assign tasks
    if (session.role !== "Manager") {
      return NextResponse.json(
        { error: "Only managers can assign tasks" },
        { status: 403 }
      );
    }

    const { listId, title, description, priority, dueDate } = await request.json();

    if (!listId || !title) {
      return NextResponse.json(
        { error: "List ID and title are required" },
        { status: 400 }
      );
    }

    // Verify user exists
    const user = await prisma.users.findUnique({
      where: { UserID: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Create task assigned to this user
    const task = await prisma.tasks.create({
      data: {
        ListID: listId,
        Title: title,
        Description: description || null,
        Priority: priority || "Medium",
        Status: "Pending",
        DueDate: dueDate ? new Date(dueDate) : null,
        AssignedTo: userId,
        CreatedBy: session.userId,
        IsPrivate: false,
      },
      include: {
        tasklists: {
          include: {
            projects: true,
          },
        },
      },
    });

    // Log task creation in history
    await prisma.taskhistory.create({
      data: {
        TaskID: task.TaskID,
        ChangedBy: session.userId,
        ChangeType: "Created and Assigned",
      },
    });

    // Notify the user
    if (userId !== session.userId) {
      await createNotification({
        userId: userId,
        type: "TASK_ASSIGNED",
        title: "New Task Assigned",
        message: `You have been assigned to "${title}"`,
        relatedId: task.TaskID,
        relatedType: "task",
      });

      sendPushNotification(userId, {
        title: "New Task Assigned",
        message: `You have been assigned to "${title}"`,
        url: `/my-tasks?taskId=${task.TaskID}`,
        notificationId: task.TaskID,
      });
    }

    return NextResponse.json(
      {
        id: task.TaskID,
        title: task.Title,
        description: task.Description,
        priority: task.Priority,
        status: task.Status,
        dueDate: task.DueDate,
        projectName: task.tasklists?.projects?.ProjectName || null,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Assign task error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
