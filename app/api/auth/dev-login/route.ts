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

  const user = await prisma.users.findUnique({
    where: { Email: email },
    include: {
      userroles: { include: { roles: true } },
    },
  });

  if (!user) {
    return NextResponse.json(
      { error: "Run `npx prisma db seed` first to create test users" },
      { status: 404 }
    );
  }

  const userRole = user.userroles[0]?.roles?.RoleName || "Employee";

  const token = generateToken({
    userId: user.UserID,
    email: user.Email,
    userName: user.UserName,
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
