import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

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
    const projectId = parseInt(id);

    const project = await prisma.projects.findUnique({
      where: { ProjectID: projectId },
      include: {
        users: { select: { UserName: true, Email: true } },
        category: true,
        tasklists: {
          include: {
            tasks: {
              include: {
                users: { select: { UserID: true, UserName: true } },
              },
              orderBy: { CreatedAt: "asc" },
            },
          },
          orderBy: { ListID: "asc" },
        },
      },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // PersonalUse users can only access their own projects
    if (session.role === "PersonalUse" && project.CreatedBy !== session.userId) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    // Convert task status to display format
    const formattedProject = {
      ...project,
      tasklists: project.tasklists.map((list) => ({
        ...list,
        tasks: list.tasks.map((task) => ({
          ...task,
          Status: statusToDisplay(task.Status),
        })),
      })),
    };

    return NextResponse.json(formattedProject);
  } catch (error) {
    console.error("Get project error:", error);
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
    const projectId = parseInt(id);

    // Check project ownership
    const existingProject = await prisma.projects.findUnique({
      where: { ProjectID: projectId },
    });

    if (!existingProject) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Managers can update any project, PersonalUse can only update their own
    if (session.role !== "Manager" && session.role !== "PersonalUse") {
      return NextResponse.json(
        { error: "Permission denied" },
        { status: 403 }
      );
    }

    if (session.role === "PersonalUse" && existingProject.CreatedBy !== session.userId) {
      return NextResponse.json(
        { error: "You can only update your own projects" },
        { status: 403 }
      );
    }

    const { projectName, description, categoryId } = await request.json();

    const project = await prisma.projects.update({
      where: { ProjectID: projectId },
      data: {
        ProjectName: projectName,
        Description: description,
        CategoryID: categoryId !== undefined ? categoryId : undefined,
      },
    });

    return NextResponse.json(project);
  } catch (error) {
    console.error("Update project error:", error);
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
    const projectId = parseInt(id);

    // Check project ownership
    const existingProject = await prisma.projects.findUnique({
      where: { ProjectID: projectId },
    });

    if (!existingProject) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Managers can delete any project, PersonalUse can only delete their own
    if (session.role !== "Manager" && session.role !== "PersonalUse") {
      return NextResponse.json(
        { error: "Permission denied" },
        { status: 403 }
      );
    }

    if (session.role === "PersonalUse" && existingProject.CreatedBy !== session.userId) {
      return NextResponse.json(
        { error: "You can only delete your own projects" },
        { status: 403 }
      );
    }

    await prisma.projects.delete({
      where: { ProjectID: projectId },
    });

    return NextResponse.json({ message: "Project deleted" });
  } catch (error) {
    console.error("Delete project error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
