import { NextRequest, NextResponse } from "next/server";
import { hash } from "bcryptjs";
import prisma from "@/lib/prisma";
import { generateToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const { userName, email, password, role } = await request.json();

    // Validate input
    if (!userName || !email || !password || !role) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    // Validate role
    if (!["Manager", "Employee", "PersonalUse"].includes(role)) {
      return NextResponse.json(
        { error: "Invalid role. Must be Manager, Employee, or PersonalUse" },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await prisma.users.findFirst({
      where: {
        OR: [{ Email: email }, { UserName: userName }],
      },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "User with this email or username already exists" },
        { status: 400 }
      );
    }

    // Hash password
    const passwordHash = await hash(password, 12);

    // Create user
    const user = await prisma.users.create({
      data: {
        UserName: userName,
        Email: email,
        PasswordHash: passwordHash,
      },
    });

    // Get or create role
    let roleRecord = await prisma.roles.findUnique({
      where: { RoleName: role },
    });

    if (!roleRecord) {
      roleRecord = await prisma.roles.create({
        data: { RoleName: role },
      });
    }

    // Assign role to user
    await prisma.userroles.create({
      data: {
        UserID: user.UserID,
        RoleID: roleRecord.RoleID,
      },
    });

    // Generate token
    const token = generateToken({
      userId: user.UserID,
      email: user.Email,
      userName: user.UserName,
      role: role,
    });

    // Set cookie and return response
    const response = NextResponse.json({
      message: "Registration successful",
      user: {
        id: user.UserID,
        userName: user.UserName,
        email: user.Email,
        role: role,
      },
    });

    response.cookies.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
