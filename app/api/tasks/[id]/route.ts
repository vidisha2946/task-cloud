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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const taskId = parseInt(id);

    const task = await prisma.tasks.findUnique({
      where: { TaskID: taskId },
      include: {
        users: { select: { UserID: true, UserName: true, Email: true } },
        tasklists: {
          include: { projects: { select: { ProjectID: true, ProjectName: true } } },
        },
        taskcomments: {
          include: { users: { select: { UserID: true, UserName: true } } },
          orderBy: { CreatedAt: "desc" },
        },
        taskhistory: {
          include: { users: { select: { UserName: true } } },
          orderBy: { ChangeTime: "desc" },
        },
      },
    });

    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    // Convert status to display format
    const formattedTask = {
      ...task,
      Status: statusToDisplay(task.Status),
    };

    return NextResponse.json(formattedTask);
  } catch (error) {
    console.error("Get task error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const taskId = parseInt(id);
    const updates = await request.json();

    // Convert status to Prisma enum format if provided
    if (updates.status) {
      updates.status = statusToPrisma(updates.status);
    }

    // Get the current task
    const currentTask = await prisma.tasks.findUnique({
      where: { TaskID: taskId },
    });

    if (!currentTask) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    // Check if employee can edit this task
    if (session.role === "Employee") {
      const isAssigned = currentTask.AssignedTo === session.userId;
      const isPrivateOwner = currentTask.IsPrivate && currentTask.CreatedBy === session.userId;

      if (!isAssigned && !isPrivateOwner) {
        return NextResponse.json(
          { error: "You can only edit tasks assigned to you or your private tasks" },
          { status: 403 }
        );
      }
    }

    // Track changes for history
    const changes: string[] = [];

    if (updates.title && updates.title !== currentTask.Title) {
      changes.push("Updated Title");
    }
    if (updates.status && updates.status !== currentTask.Status) {
      changes.push("Updated Status");
    }
    if (updates.priority && updates.priority !== currentTask.Priority) {
      changes.push("Updated Priority");
    }
    if (updates.listId && updates.listId !== currentTask.ListID) {
      changes.push("Moved Task");
    }

    // Update the task
    const task = await prisma.tasks.update({
      where: { TaskID: taskId },
      data: {
        Title: updates.title,
        Description: updates.description,
        Priority: updates.priority,
        Status: updates.status,
        DueDate: updates.dueDate ? new Date(updates.dueDate) : undefined,
        ListID: updates.listId,
        AssignedTo: updates.assignedTo,
      },
    });

    // Log changes in history
    for (const changeType of changes) {
      await prisma.taskhistory.create({
        data: {
          TaskID: taskId,
          ChangedBy: session.userId,
          ChangeType: changeType,
        },
      });
    }

    // Send notifications for task updates
    const previousAssignee = currentTask.AssignedTo;
    const newAssignee = updates.assignedTo;

    // If task was reassigned, notify the new assignee
    if (newAssignee && newAssignee !== previousAssignee && newAssignee !== session.userId) {
      await createNotification({
        userId: newAssignee,
        type: "TASK_ASSIGNED",
        title: "Task Assigned",
        message: `You have been assigned to "${task.Title}"`,
        relatedId: taskId,
        relatedType: "task",
      });
      sendPushNotification(newAssignee, {
        title: "Task Assigned",
        message: `You have been assigned to "${task.Title}"`,
        url: `/my-tasks?taskId=${taskId}`,
        notificationId: taskId,
      });
    }

    // Notify assignee about task updates (if not the one making changes)
    if (task.AssignedTo && task.AssignedTo !== session.userId && changes.length > 0) {
      await createNotification({
        userId: task.AssignedTo,
        type: "TASK_UPDATED",
        title: "Task Updated",
        message: `"${task.Title}" has been updated: ${changes.join(", ")}`,
        relatedId: taskId,
        relatedType: "task",
      });
      sendPushNotification(task.AssignedTo, {
        title: "Task Updated",
        message: `"${task.Title}" has been updated`,
        url: `/my-tasks?taskId=${taskId}`,
        notificationId: taskId,
      });
    }

    // Notify if task was completed
    if (updates.status === "Completed" && currentTask.Status !== "Completed") {
      // Notify the project creator if different from current user
      const tasklist = await prisma.tasklists.findUnique({
        where: { ListID: task.ListID! },
        include: { projects: true },
      });
      if (tasklist?.projects?.CreatedBy && tasklist.projects.CreatedBy !== session.userId) {
        await createNotification({
          userId: tasklist.projects.CreatedBy,
          type: "TASK_COMPLETED",
          title: "Task Completed",
          message: `"${task.Title}" has been marked as completed`,
          relatedId: taskId,
          relatedType: "task",
        });
      }
    }

    return NextResponse.json(task);
  } catch (error) {
    console.error("Update task error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const taskId = parseInt(id);

    // Get the task to check permissions
    const task = await prisma.tasks.findUnique({
      where: { TaskID: taskId },
    });

    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    // Check permissions: Manager can delete any task, Employee can only delete their private tasks
    const isManager = session.role === "Manager";
    const isPrivateOwner = task.IsPrivate && task.CreatedBy === session.userId;

    if (!isManager && !isPrivateOwner) {
      return NextResponse.json(
        { error: "You can only delete your own private tasks" },
        { status: 403 }
      );
    }

    await prisma.tasks.delete({
      where: { TaskID: taskId },
    });

    return NextResponse.json({ message: "Task deleted" });
  } catch (error) {
    console.error("Delete task error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
