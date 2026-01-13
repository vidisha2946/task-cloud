import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const projects = await prisma.project.findMany({
      include: {
        creator: { select: { userName: true } },
        taskLists: {
          include: {
            tasks: {
              select: { status: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Transform to include task counts
    const projectsWithStats = projects.map((project) => {
      const allTasks = project.taskLists.flatMap((list) => list.tasks);
      const totalTasks = allTasks.length;
      const completedTasks = allTasks.filter((t) => t.status === "Completed").length;

      return {
        id: project.id,
        projectName: project.projectName,
        description: project.description,
        createdBy: project.createdBy,
        creatorName: project.creator.userName,
        createdAt: project.createdAt,
        totalTasks,
        completedTasks,
        progress: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
      };
    });

    return NextResponse.json(projectsWithStats);
  } catch (error) {
    console.error("Projects error:", error);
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

    if (session.role !== "Manager") {
      return NextResponse.json(
        { error: "Only managers can create projects" },
        { status: 403 }
      );
    }

    const { projectName, description } = await request.json();

    if (!projectName) {
      return NextResponse.json(
        { error: "Project name is required" },
        { status: 400 }
      );
    }

    const project = await prisma.project.create({
      data: {
        projectName,
        description,
        createdBy: session.userId,
      },
    });

    // Create default task lists
    await prisma.taskList.createMany({
      data: [
        { projectId: project.id, listName: "To Do" },
        { projectId: project.id, listName: "In Progress" },
        { projectId: project.id, listName: "Done" },
      ],
    });

    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    console.error("Create project error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
