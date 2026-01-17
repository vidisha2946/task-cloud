import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const usersData = await prisma.users.findMany({
      select: {
        UserID: true,
        UserName: true,
        Email: true,
        CreatedAt: true,
        userroles: {
          include: { roles: true },
        },
      },
      orderBy: { CreatedAt: "desc" },
    });

    const formattedUsers = usersData.map((user) => ({
      id: user.UserID,
      userName: user.UserName,
      email: user.Email,
      createdAt: user.CreatedAt,
      role: user.userroles[0]?.roles?.RoleName || "Employee",
    }));

    return NextResponse.json(formattedUsers);
  } catch (error) {
    console.error("Get users error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
