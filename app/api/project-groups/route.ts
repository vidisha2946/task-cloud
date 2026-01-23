import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

// Get all project groupsi want to   reate vite + react 
export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.role !== "Manager") {
      return NextResponse.json(
        { error: "Only managers can view project groups" },
        { status: 403 }
      );
    }

    const groups = await prisma.projectgroups.findMany({
      include: {
        users: {
          select: {
            UserName: true,
          },
        },
        projects: {
          select: {
            ProjectID: true,
            ProjectName: true,
          },
        },
        members: {
          include: {
            users: {
              select: {
                UserID: true,
                UserName: true,
                Email: true,
              },
            },
          },
        },
      },
      orderBy: { CreatedAt: "desc" },
    });

    const formattedGroups = groups.map((group) => ({
      id: group.GroupID,
      name: group.GroupName,
      description: group.Description,
      color: group.Color,
      icon: group.Icon,
      createdBy: group.users?.UserName || "Unknown",
      createdAt: group.CreatedAt,
      projectCount: group.projects.length,
      memberCount: group.members.length,
      projects: group.projects.map((p) => ({
        id: p.ProjectID,
        name: p.ProjectName,
      })),
      members: group.members.map((m) => ({
        id: m.users.UserID,
        userName: m.users.UserName,
        email: m.users.Email,
        role: m.Role,
      })),
    }));

    return NextResponse.json(formattedGroups);
  } catch (error) {
    console.error("Get project groups error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// Create a new project group
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.role !== "Manager") {
      return NextResponse.json(
        { error: "Only managers can create project groups" },
        { status: 403 }
      );
    }

    const { name, description, color, icon, memberIds, projectIds } = await request.json();

    if (!name) {
      return NextResponse.json(
        { error: "Group name is required" },
        { status: 400 }
      );
    }

    // Create the group
    const group = await prisma.projectgroups.create({
      data: {
        GroupName: name,
        Description: description || null,
        Color: color || "#8B5CF6",
        Icon: icon || "Users",
        CreatedBy: session.userId,
      },
    });

    // Add members if provided
    if (memberIds && memberIds.length > 0) {
      await prisma.projectgroupmembers.createMany({
        data: memberIds.map((userId: number) => ({
          GroupID: group.GroupID,
          UserID: userId,
          Role: "Member",
        })),
      });
    }

    // Update projects to belong to this group
    if (projectIds && projectIds.length > 0) {
      await prisma.projects.updateMany({
        where: {
          ProjectID: { in: projectIds },
        },
        data: {
          GroupID: group.GroupID,
        },
      });
    }

    return NextResponse.json(
      {
        id: group.GroupID,
        name: group.GroupName,
        description: group.Description,
        color: group.Color,
        icon: group.Icon,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create project group error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

