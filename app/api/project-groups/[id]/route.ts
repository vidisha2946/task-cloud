import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

// Get a specific project group
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    const { id } = await params;
    const groupId = parseInt(id);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.role !== "Manager") {
      return NextResponse.json(
        { error: "Only managers can view project groups" },
        { status: 403 }
      );
    }

    const group = await prisma.projectgroups.findUnique({
      where: { GroupID: groupId },
      include: {
        users: {
          select: {
            UserName: true,
          },
        },
        projects: {
          include: {
            tasklists: {
              include: {
                tasks: {
                  select: { Status: true },
                },
              },
            },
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
    });

    if (!group) {
      return NextResponse.json({ error: "Group not found" }, { status: 404 });
    }

    const formattedGroup = {
      id: group.GroupID,
      name: group.GroupName,
      description: group.Description,
      color: group.Color,
      icon: group.Icon,
      createdBy: group.users?.UserName || "Unknown",
      createdAt: group.CreatedAt,
      projects: group.projects.map((p) => {
        const allTasks = p.tasklists.flatMap((tl) => tl.tasks);
        const totalTasks = allTasks.length;
        const completedTasks = allTasks.filter((t) => t.Status === "Completed").length;
        return {
          id: p.ProjectID,
          name: p.ProjectName,
          description: p.Description,
          totalTasks,
          completedTasks,
          progress: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
        };
      }),
      members: group.members.map((m) => ({
        id: m.users.UserID,
        userName: m.users.UserName,
        email: m.users.Email,
        role: m.Role,
      })),
    };

    return NextResponse.json(formattedGroup);
  } catch (error) {
    console.error("Get project group error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// Update a project group
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    const { id } = await params;
    const groupId = parseInt(id);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.role !== "Manager") {
      return NextResponse.json(
        { error: "Only managers can update project groups" },
        { status: 403 }
      );
    }

    const { name, description, color, icon, memberIds, projectIds } = await request.json();

    // Update group details
    const group = await prisma.projectgroups.update({
      where: { GroupID: groupId },
      data: {
        GroupName: name,
        Description: description,
        Color: color,
        Icon: icon,
      },
    });

    // Update members if provided
    if (memberIds !== undefined) {
      // Remove all existing members
      await prisma.projectgroupmembers.deleteMany({
        where: { GroupID: groupId },
      });

      // Add new members
      if (memberIds.length > 0) {
        await prisma.projectgroupmembers.createMany({
          data: memberIds.map((userId: number) => ({
            GroupID: groupId,
            UserID: userId,
            Role: "Member",
          })),
        });
      }
    }

    // Update projects if provided
    if (projectIds !== undefined) {
      // Remove group from all projects
      await prisma.projects.updateMany({
        where: { GroupID: groupId },
        data: { GroupID: null },
      });

      // Add projects to group
      if (projectIds.length > 0) {
        await prisma.projects.updateMany({
          where: {
            ProjectID: { in: projectIds },
          },
          data: { GroupID: groupId },
        });
      }
    }

    return NextResponse.json({
      id: group.GroupID,
      name: group.GroupName,
      description: group.Description,
      color: group.Color,
      icon: group.Icon,
    });
  } catch (error) {
    console.error("Update project group error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// Delete a project group
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    const { id } = await params;
    const groupId = parseInt(id);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.role !== "Manager") {
      return NextResponse.json(
        { error: "Only managers can delete project groups" },
        { status: 403 }
      );
    }

    // Remove group from projects first
    await prisma.projects.updateMany({
      where: { GroupID: groupId },
      data: { GroupID: null },
    });

    // Delete the group (members will be cascade deleted)
    await prisma.projectgroups.delete({
      where: { GroupID: groupId },
    });

    return NextResponse.json({ message: "Group deleted successfully" });
  } catch (error) {
    console.error("Delete project group error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
