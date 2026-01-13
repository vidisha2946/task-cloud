import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { generateToken } from "@/lib/auth";

// DEV ONLY - Auto login for development
export async function GET(request: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available in production" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const role = searchParams.get("role") || "Manager";

  const email = role === "Manager" ? "manager@test.com" : "employee@test.com";

  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      userRoles: { include: { role: true } },
    },
  });

  if (!user) {
    return NextResponse.json(
      { error: "Run `npx prisma db seed` first to create test users" },
      { status: 404 }
    );
  }

  const userRole = user.userRoles[0]?.role?.roleName || "Employee";

  const token = generateToken({
    userId: user.id,
    email: user.email,
    userName: user.userName,
    role: userRole,
  });

  const response = NextResponse.redirect(new URL("/dashboard", request.url));

  response.cookies.set("auth-token", token, {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });

  return response;
}
