import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { projects, tasklists, projectcategories } from "@/generated/prisma/client";

type ProjectWithRelations = projects & {
  users: { UserName: string } | null;
  category: projectcategories | null;
  tasklists: (tasklists & { tasks: { Status: string }[] })[];
};

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");

    const where: Record<string, unknown> = {};

    // For PersonalUse users, only show their own projects
    if (session.role === "PersonalUse") {
      where.CreatedBy = session.userId;
    }

    if (search) {
      where.AND = [
        session.role === "PersonalUse" ? { CreatedBy: session.userId } : {},
        {
          OR: [
            { ProjectName: { contains: search } },
            { Description: { contains: search } },
            { users: { UserName: { contains: search } } },
          ],
        },
      ];
      // Remove the CreatedBy from top level if we're using AND
      if (session.role === "PersonalUse") {
        delete where.CreatedBy;
      }
    }

    const projectsData = await prisma.projects.findMany({
      where,
      include: {
        users: { select: { UserName: true } },
        category: true,
        tasklists: {
          include: {
            tasks: {
              select: { Status: true },
            },
          },
        },
      },
      orderBy: { CreatedAt: "desc" },
    });

    // Transform to include task counts
    const projectsWithStats = projectsData.map((project: ProjectWithRelations) => {
      const allTasks = project.tasklists.flatMap((list: tasklists & { tasks: { Status: string }[] }) => list.tasks);
      const totalTasks = allTasks.length;
      const completedTasks = allTasks.filter((t: { Status: string }) => t.Status === "Completed").length;

      return {
        id: project.ProjectID,
        projectName: project.ProjectName,
        description: project.Description,
        createdBy: project.CreatedBy,
        creatorName: project.users?.UserName,
        createdAt: project.CreatedAt,
        categoryId: project.CategoryID,
        category: project.category ? {
          id: project.category.CategoryID,
          name: project.category.CategoryName,
          color: project.category.Color,
        } : null,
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

    // Allow Managers and PersonalUse users to create projects
    if (session.role !== "Manager" && session.role !== "PersonalUse") {
      return NextResponse.json(
        { error: "Only managers and personal use accounts can create projects" },
        { status: 403 }
      );
    }

    const { projectName, description, categoryId } = await request.json();

    if (!projectName) {
      return NextResponse.json(
        { error: "Project name is required" },
        { status: 400 }
      );
    }

    const project = await prisma.projects.create({
      data: {
        ProjectName: projectName,
        Description: description,
        CreatedBy: session.userId,
        CategoryID: categoryId || null,
      },
    });

    // Create default task lists
    await prisma.tasklists.createMany({
      data: [
        { ProjectID: project.ProjectID, ListName: "To Do" },
        { ProjectID: project.ProjectID, ListName: "In Progress" },
        { ProjectID: project.ProjectID, ListName: "Done" },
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
