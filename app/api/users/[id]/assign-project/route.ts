import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { createNotification } from "@/lib/notifications";

// Get projects available to assign to a user
export async function GET(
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
        { error: "Only managers can view assignable projects" },
        { status: 403 }
      );
    }

    // Get all projects with their task lists
    const projects = await prisma.projects.findMany({
      select: {
        ProjectID: true,
        ProjectName: true,
        Description: true,
        tasklists: {
          select: {
            ListID: true,
            ListName: true,
          },
        },
      },
      orderBy: { CreatedAt: "desc" },
    });

    const formattedProjects = projects.map((p) => ({
      id: p.ProjectID,
      name: p.ProjectName,
      description: p.Description,
      taskLists: p.tasklists.map((tl) => ({
        id: tl.ListID,
        name: tl.ListName,
      })),
    }));

    return NextResponse.json(formattedProjects);
  } catch (error) {
    console.error("Get projects error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// Add a user to a project (by creating an initial task or group membership)
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    const { id } = await params;
    const userId = parseInt(id);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.role !== "Manager") {
      return NextResponse.json(
        { error: "Only managers can assign projects" },
        { status: 403 }
      );
    }

    const { projectId, groupId } = await request.json();

    if (!projectId && !groupId) {
      return NextResponse.json(
        { error: "Project ID or Group ID is required" },
        { status: 400 }
      );
    }

    // Verify user exists
    const user = await prisma.users.findUnique({
      where: { UserID: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // If assigning to a group
    if (groupId) {
      // Check if already a member
      const existingMember = await prisma.projectgroupmembers.findUnique({
        where: {
          GroupID_UserID: {
            GroupID: groupId,
            UserID: userId,
          },
        },
      });

      if (existingMember) {
        return NextResponse.json(
          { error: "User is already a member of this group" },
          { status: 409 }
        );
      }

      const member = await prisma.projectgroupmembers.create({
        data: {
          GroupID: groupId,
          UserID: userId,
          Role: "Member",
        },
        include: {
          projectgroup: true,
        },
      });

      // Notify user
      await createNotification({
        userId: userId,
        type: "PROJECT_UPDATED",
        title: "Added to Project Group",
        message: `You have been added to the "${member.projectgroup.GroupName}" group`,
        relatedId: groupId,
        relatedType: "group",
      });

      return NextResponse.json(
        {
          message: "User added to group successfully",
          groupId: groupId,
          groupName: member.projectgroup.GroupName,
        },
        { status: 201 }
      );
    }

    // If assigning to a project directly - create a placeholder task
    const project = await prisma.projects.findUnique({
      where: { ProjectID: projectId },
      include: {
        tasklists: true,
      },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Find the "To Do" list or first list
    const todoList = project.tasklists.find((tl) => tl.ListName === "To Do") || project.tasklists[0];

    if (!todoList) {
      return NextResponse.json(
        { error: "Project has no task lists" },
        { status: 400 }
      );
    }

    // Create a welcome/onboarding task
    const task = await prisma.tasks.create({
      data: {
        ListID: todoList.ListID,
        Title: `Welcome to ${project.ProjectName}`,
        Description: `You have been assigned to the ${project.ProjectName} project. Check with your manager for specific tasks.`,
        Priority: "Low",
        Status: "Pending",
        AssignedTo: userId,
        CreatedBy: session.userId,
        IsPrivate: false,
      },
    });

    // Notify user
    await createNotification({
      userId: userId,
      type: "PROJECT_UPDATED",
      title: "Added to Project",
      message: `You have been assigned to the "${project.ProjectName}" project`,
      relatedId: projectId,
      relatedType: "project",
    });

    return NextResponse.json(
      {
        message: "User added to project successfully",
        projectId: projectId,
        projectName: project.ProjectName,
        taskId: task.TaskID,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Assign project error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
