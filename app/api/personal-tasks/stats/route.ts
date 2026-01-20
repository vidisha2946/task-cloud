import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { personaltask_Status } from "@/generated/prisma/client";

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.userId;

    // Get task counts by status
    const [totalTasks, pendingCount, inProgressCount, completedCount] = await Promise.all([
      prisma.personaltasks.count({
        where: { UserID: userId },
      }),
      prisma.personaltasks.count({
        where: { UserID: userId, Status: personaltask_Status.Pending },
      }),
      prisma.personaltasks.count({
        where: { UserID: userId, Status: personaltask_Status.In_Progress },
      }),
      prisma.personaltasks.count({
        where: { UserID: userId, Status: personaltask_Status.Completed },
      }),
    ]);

    // Get overdue tasks (due date in the past and not completed)
    const overdueCount = await prisma.personaltasks.count({
      where: {
        UserID: userId,
        DueDate: {
          lt: new Date(),
        },
        Status: {
          not: personaltask_Status.Completed,
        },
      },
    });

    // Get project count (personal projects)
    const projectCount = await prisma.projects.count({
      where: { CreatedBy: userId },
    });

    return NextResponse.json({
      totalTasks,
      pendingCount,
      inProgressCount,
      completedCount,
      overdueCount,
      projectCount,
    });
  } catch (error) {
    console.error("Failed to fetch personal stats:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
