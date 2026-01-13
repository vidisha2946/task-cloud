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
    if (!["Manager", "Employee"].includes(role)) {
      return NextResponse.json(
        { error: "Invalid role. Must be Manager or Employee" },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { userName }],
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
    const user = await prisma.user.create({
      data: {
        userName,
        email,
        passwordHash,
      },
    });

    // Get or create role
    let roleRecord = await prisma.role.findUnique({
      where: { roleName: role },
    });

    if (!roleRecord) {
      roleRecord = await prisma.role.create({
        data: { roleName: role },
      });
    }

    // Assign role to user
    await prisma.userRole.create({
      data: {
        userId: user.id,
        roleId: roleRecord.id,
      },
    });

    // Generate token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      userName: user.userName,
      role: role,
    });

    // Set cookie and return response
    const response = NextResponse.json({
      message: "Registration successful",
      user: {
        id: user.id,
        userName: user.userName,
        email: user.email,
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
