import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function DELETE() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.userId;

    // Delete user and all related data in a transaction
    await prisma.$transaction(async (tx) => {
      // Delete task comments made by this user
      await tx.taskcomments.deleteMany({
        where: { UserID: userId },
      });

      // Delete task history for tasks changed by this user
      await tx.taskhistory.deleteMany({
        where: { ChangedBy: userId },
      });

      // Get all tasks assigned to this user
      const userTasks = await tx.tasks.findMany({
        where: { AssignedTo: userId },
        select: { TaskID: true },
      });

      const taskIds = userTasks.map((t) => t.TaskID);

      if (taskIds.length > 0) {
        // Delete comments on user's tasks
        await tx.taskcomments.deleteMany({
          where: { TaskID: { in: taskIds } },
        });

        // Delete history for user's tasks
        await tx.taskhistory.deleteMany({
          where: { TaskID: { in: taskIds } },
        });

        // Delete user's tasks
        await tx.tasks.deleteMany({
          where: { AssignedTo: userId },
        });
      }

      // Delete user roles
      await tx.userroles.deleteMany({
        where: { UserID: userId },
      });

      // Finally delete the user
      await tx.users.delete({
        where: { UserID: userId },
      });
    });

    // Clear the auth cookie
    const cookieStore = await cookies();
    cookieStore.delete("auth-token");

    return NextResponse.json({ message: "Account deleted successfully" });
  } catch (error) {
    console.error("Delete account error:", error);
    return NextResponse.json(
      { error: "Failed to delete account" },
      { status: 500 }
    );
  }
}
