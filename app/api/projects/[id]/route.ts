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
    const projectId = parseInt(id);

    const project = await prisma.projects.findUnique({
      where: { ProjectID: projectId },
      include: {
        users: { select: { UserName: true, Email: true } },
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

    return NextResponse.json(project);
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

    if (session.role !== "Manager") {
      return NextResponse.json(
        { error: "Only managers can update projects" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const projectId = parseInt(id);
    const { projectName, description } = await request.json();

    const project = await prisma.projects.update({
      where: { ProjectID: projectId },
      data: { ProjectName: projectName, Description: description },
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

    if (session.role !== "Manager") {
      return NextResponse.json(
        { error: "Only managers can delete projects" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const projectId = parseInt(id);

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
