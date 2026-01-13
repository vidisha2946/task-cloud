import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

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

    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: {
        assignee: { select: { id: true, userName: true, email: true } },
        taskAssignees: {
          include: { user: { select: { id: true, userName: true, email: true } } },
        },
        taskList: {
          include: { project: { select: { id: true, projectName: true } } },
        },
        comments: {
          include: { user: { select: { id: true, userName: true } } },
          orderBy: { createdAt: "desc" },
        },
        history: {
          include: { user: { select: { userName: true } } },
          orderBy: { changeTime: "desc" },
        },
      },
    });

    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    return NextResponse.json(task);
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

    // Get the current task
    const currentTask = await prisma.task.findUnique({
      where: { id: taskId },
      include: { taskAssignees: true },
    });

    if (!currentTask) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    // Check if employee can edit this task
    if (session.role === "Employee") {
      const isAssigned =
        currentTask.assignedTo === session.userId ||
        currentTask.taskAssignees.some((a) => a.userId === session.userId);

      if (!isAssigned) {
        return NextResponse.json(
          { error: "You can only edit tasks assigned to you" },
          { status: 403 }
        );
      }
    }

    // Track changes for history
    const changes: { field: string; oldValue: string; newValue: string }[] = [];

    if (updates.title && updates.title !== currentTask.title) {
      changes.push({ field: "Title", oldValue: currentTask.title, newValue: updates.title });
    }
    if (updates.status && updates.status !== currentTask.status) {
      changes.push({ field: "Status", oldValue: currentTask.status, newValue: updates.status });
    }
    if (updates.priority && updates.priority !== currentTask.priority) {
      changes.push({ field: "Priority", oldValue: currentTask.priority, newValue: updates.priority });
    }
    if (updates.listId && updates.listId !== currentTask.listId) {
      changes.push({ field: "List", oldValue: String(currentTask.listId), newValue: String(updates.listId) });
    }

    // Update the task
    const task = await prisma.task.update({
      where: { id: taskId },
      data: {
        title: updates.title,
        description: updates.description,
        priority: updates.priority,
        status: updates.status,
        dueDate: updates.dueDate ? new Date(updates.dueDate) : undefined,
        listId: updates.listId,
        assignedTo: updates.assignedTo,
      },
    });

    // Update assignees if provided
    if (updates.assigneeIds) {
      await prisma.taskAssignee.deleteMany({ where: { taskId } });
      await prisma.taskAssignee.createMany({
        data: updates.assigneeIds.map((userId: number) => ({
          taskId,
          userId,
        })),
      });
    }

    // Log changes in history
    for (const change of changes) {
      await prisma.taskHistory.create({
        data: {
          taskId,
          changedBy: session.userId,
          changeType: `Updated ${change.field}`,
          oldValue: change.oldValue,
          newValue: change.newValue,
        },
      });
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

    if (session.role !== "Manager") {
      return NextResponse.json(
        { error: "Only managers can delete tasks" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const taskId = parseInt(id);

    await prisma.task.delete({
      where: { id: taskId },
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
