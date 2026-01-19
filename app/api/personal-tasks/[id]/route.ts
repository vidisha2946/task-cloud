import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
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

    const task = await prisma.personaltasks.findFirst({
      where: {
        TaskID: taskId,
        UserID: session.userId,
      },
      include: {
        category: true,
      },
    });

    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    return NextResponse.json({ task });
  } catch (error) {
    console.error("Failed to fetch personal task:", error);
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

    // Verify task belongs to user
    const existingTask = await prisma.personaltasks.findFirst({
      where: {
        TaskID: taskId,
        UserID: session.userId,
      },
    });

    if (!existingTask) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    const body = await request.json();
    const updateData: Record<string, unknown> = {};

    if (body.title !== undefined) updateData.Title = body.title;
    if (body.description !== undefined) updateData.Description = body.description;
    if (body.priority !== undefined) updateData.Priority = body.priority;
    if (body.status !== undefined) updateData.Status = body.status;
    if (body.dueDate !== undefined) updateData.DueDate = body.dueDate ? new Date(body.dueDate) : null;
    if (body.notes !== undefined) updateData.Notes = body.notes;
    if (body.categoryId !== undefined) updateData.CategoryID = body.categoryId;

    const task = await prisma.personaltasks.update({
      where: { TaskID: taskId },
      data: updateData,
      include: {
        category: true,
      },
    });

    return NextResponse.json({ task });
  } catch (error) {
    console.error("Failed to update personal task:", error);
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

    // Verify task belongs to user
    const existingTask = await prisma.personaltasks.findFirst({
      where: {
        TaskID: taskId,
        UserID: session.userId,
      },
    });

    if (!existingTask) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    await prisma.personaltasks.delete({
      where: { TaskID: taskId },
    });

    return NextResponse.json({ message: "Task deleted successfully" });
  } catch (error) {
    console.error("Failed to delete personal task:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
