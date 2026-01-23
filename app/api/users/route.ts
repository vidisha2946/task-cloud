import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const employeesOnly = searchParams.get("employeesOnly") === "true";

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

    let formattedUsers = usersData.map((user) => ({
      id: user.UserID,
      userName: user.UserName,
      email: user.Email,
      createdAt: user.CreatedAt,
      role: user.userroles[0]?.roles?.RoleName || "Employee",
    }));

    // Filter to only employees if requested
    if (employeesOnly) {
      formattedUsers = formattedUsers.filter((user) => user.role === "Employee");
    }

    return NextResponse.json(formattedUsers);
  } catch (error) {
    console.error("Get users error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// Create new employee (Manager only)
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Only managers can create employees
    if (session.role !== "Manager") {
      return NextResponse.json(
        { error: "Only managers can add employees" },
        { status: 403 }
      );
    }

    const { userName, email, password } = await request.json();

    if (!userName || !email || !password) {
      return NextResponse.json(
        { error: "Username, email, and password are required" },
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
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.users.create({
      data: {
        UserName: userName,
        Email: email,
        PasswordHash: hashedPassword,
      },
    });

    // Get Employee role
    let employeeRole = await prisma.roles.findFirst({
      where: { RoleName: "Employee" },
    });

    // Create role if it doesn't exist
    if (!employeeRole) {
      employeeRole = await prisma.roles.create({
        data: { RoleName: "Employee" },
      });
    }

    // Assign Employee role
    await prisma.userroles.create({
      data: {
        UserID: user.UserID,
        RoleID: employeeRole.RoleID,
      },
    });

    return NextResponse.json(
      {
        id: user.UserID,
        userName: user.UserName,
        email: user.Email,
        role: "Employee",
        createdAt: user.CreatedAt,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create user error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
