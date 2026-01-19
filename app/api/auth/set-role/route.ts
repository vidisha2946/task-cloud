import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, generateToken } from "@/lib/auth";
import { cookies } from "next/headers";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { role } = await request.json();

    if (!role || !["Manager", "Employee", "PersonalUse"].includes(role)) {
      return NextResponse.json(
        { error: "Invalid role. Must be 'Manager', 'Employee', or 'PersonalUse'" },
        { status: 400 }
      );
    }

    // Find the role in the roles table
    let roleRecord = await prisma.roles.findUnique({
      where: { RoleName: role },
    });

    // Create role if it doesn't exist
    if (!roleRecord) {
      roleRecord = await prisma.roles.create({
        data: { RoleName: role },
      });
    }

    // Check if user already has a role
    const existingUserRole = await prisma.userroles.findFirst({
      where: { UserID: session.userId },
    });

    if (existingUserRole) {
      // Update existing role
      await prisma.userroles.update({
        where: { UserRoleID: existingUserRole.UserRoleID },
        data: { RoleID: roleRecord.RoleID },
      });
    } else {
      // Create new user role
      await prisma.userroles.create({
        data: {
          UserID: session.userId,
          RoleID: roleRecord.RoleID,
        },
      });
    }

    // Generate new JWT with updated role
    const newToken = generateToken({
      userId: session.userId,
      email: session.email,
      userName: session.userName,
      role: role,
    });

    // Update cookie
    const cookieStore = await cookies();
    cookieStore.set("auth-token", newToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return NextResponse.json({
      success: true,
      user: {
        id: session.userId,
        email: session.email,
        userName: session.userName,
        role: role,
      },
    });
  } catch (error) {
    console.error("Set role error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
