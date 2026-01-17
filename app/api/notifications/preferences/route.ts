import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let preferences = await prisma.notificationpreferences.findUnique({
      where: { UserID: session.userId },
    });

    // Create default preferences if they don't exist
    if (!preferences) {
      preferences = await prisma.notificationpreferences.create({
        data: {
          UserID: session.userId,
          EmailNotifications: true,
          PushNotifications: true,
          TaskAssigned: true,
          TaskUpdated: true,
          TaskCommented: true,
          ProjectUpdated: true,
        },
      });
    }

    return NextResponse.json(preferences);
  } catch (error) {
    console.error("Get notification preferences error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const updates = await request.json();

    const allowedFields = [
      "EmailNotifications",
      "PushNotifications",
      "TaskAssigned",
      "TaskUpdated",
      "TaskCommented",
      "ProjectUpdated",
    ];

    const filteredUpdates: Record<string, boolean> = {};
    for (const field of allowedFields) {
      if (typeof updates[field] === "boolean") {
        filteredUpdates[field] = updates[field];
      }
    }

    const preferences = await prisma.notificationpreferences.upsert({
      where: { UserID: session.userId },
      update: filteredUpdates,
      create: {
        UserID: session.userId,
        ...filteredUpdates,
      },
    });

    return NextResponse.json(preferences);
  } catch (error) {
    console.error("Update notification preferences error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
