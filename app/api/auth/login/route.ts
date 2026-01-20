import { NextRequest, NextResponse } from "next/server";
import { compare } from "bcryptjs";
import prisma from "@/lib/prisma";
import { generateToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // Find user
    const user = await prisma.users.findUnique({
      where: { Email: email },
      include: {
        userroles: {
          include: {
            roles: true,
          },
        },
      },
    });

    if (!user || !user.PasswordHash) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Verify password
    const isValidPassword = await compare(password, user.PasswordHash);

    if (!isValidPassword) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Get user's role
    const userRole = user.userroles[0]?.roles?.RoleName || "Employee";

    // Generate token
    const token = generateToken({
      userId: user.UserID,
      email: user.Email,
      userName: user.UserName,
      role: userRole,
    });

    // Set cookie and return response
    const response = NextResponse.json({
      message: "Login successful",
      user: {
        id: user.UserID,
        userName: user.UserName,
        email: user.Email,
        role: userRole,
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
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
