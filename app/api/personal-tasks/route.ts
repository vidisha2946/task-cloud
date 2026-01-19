import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const tasks = await prisma.personaltasks.findMany({
      where: { UserID: session.userId },
      include: {
        category: true,
      },
      orderBy: [
        { Status: "asc" },
        { Priority: "desc" },
        { DueDate: "asc" },
        { CreatedAt: "desc" },
      ],
    });

    return NextResponse.json({ tasks });
  } catch (error) {
    console.error("Failed to fetch personal tasks:", error);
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

    const { title, description, priority, status, dueDate, notes, categoryId } =
      await request.json();

    if (!title) {
      return NextResponse.json(
        { error: "Title is required" },
        { status: 400 }
      );
    }

    const task = await prisma.personaltasks.create({
      data: {
        UserID: session.userId,
        Title: title,
        Description: description || null,
        Priority: priority || "Medium",
        Status: status || "Pending",
        DueDate: dueDate ? new Date(dueDate) : null,
        Notes: notes || null,
        CategoryID: categoryId || null,
      },
      include: {
        category: true,
      },
    });

    return NextResponse.json({ task }, { status: 201 });
  } catch (error) {
    console.error("Failed to create personal task:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
