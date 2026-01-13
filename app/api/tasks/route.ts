import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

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
      where.taskList = { projectId: parseInt(projectId) };
    }

    if (status) {
      where.status = status;
    }

    if (priority) {
      where.priority = priority;
    }

    if (assignedTo) {
      where.OR = [
        { assignedTo: parseInt(assignedTo) },
        { taskAssignees: { some: { userId: parseInt(assignedTo) } } },
      ];
    }

    if (myTasks || !isManager) {
      where.OR = [
        { assignedTo: session.userId },
        { taskAssignees: { some: { userId: session.userId } } },
      ];
    }

    if (search) {
      where.AND = [
        {
          OR: [
            { title: { contains: search } },
            { description: { contains: search } },
          ],
        },
      ];
    }

    const tasks = await prisma.task.findMany({
      where,
      include: {
        assignee: { select: { id: true, userName: true } },
        taskAssignees: {
          include: { user: { select: { id: true, userName: true } } },
        },
        taskList: {
          include: { project: { select: { id: true, projectName: true } } },
        },
        _count: { select: { comments: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(tasks);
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

    const task = await prisma.task.create({
      data: {
        listId,
        title,
        description,
        priority: priority || "Medium",
        status: "Pending",
        dueDate: dueDate ? new Date(dueDate) : null,
        assignedTo: assigneeIds?.[0] || null,
      },
    });

    // If multiple assignees (Manager feature)
    if (assigneeIds && assigneeIds.length > 0) {
      await prisma.taskAssignee.createMany({
        data: assigneeIds.map((userId: number) => ({
          taskId: task.id,
          userId,
        })),
      });
    }

    // Log task creation in history
    await prisma.taskHistory.create({
      data: {
        taskId: task.id,
        changedBy: session.userId,
        changeType: "Created",
        newValue: title,
      },
    });

    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    console.error("Create task error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
