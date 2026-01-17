import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { createNotification } from "@/lib/notifications";
import { sendPushNotification } from "@/lib/push-notifications";

export async function POST(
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
    const { commentText } = await request.json();

    if (!commentText) {
      return NextResponse.json(
        { error: "Comment text is required" },
        { status: 400 }
      );
    }

    // Get the task to notify the assignee
    const task = await prisma.tasks.findUnique({
      where: { TaskID: taskId },
      select: { Title: true, AssignedTo: true },
    });

    const comment = await prisma.taskcomments.create({
      data: {
        TaskID: taskId,
        UserID: session.userId,
        CommentText: commentText,
      },
      include: {
        users: { select: { UserID: true, UserName: true } },
      },
    });

    // Log comment in history
    await prisma.taskhistory.create({
      data: {
        TaskID: taskId,
        ChangedBy: session.userId,
        ChangeType: "Added Comment",
      },
    });

    // Notify the task assignee about the new comment (if not the commenter)
    if (task?.AssignedTo && task.AssignedTo !== session.userId) {
      await createNotification({
        userId: task.AssignedTo,
        type: "TASK_COMMENTED",
        title: "New Comment",
        message: `${session.userName} commented on "${task.Title}"`,
        relatedId: taskId,
        relatedType: "task",
      });
      sendPushNotification(task.AssignedTo, {
        title: "New Comment",
        message: `${session.userName} commented on "${task.Title}"`,
        url: `/my-tasks?taskId=${taskId}`,
        notificationId: comment.CommentID,
      });
    }

    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    console.error("Create comment error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
