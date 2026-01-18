
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateToken } from "@/lib/auth";
import { cookies } from "next/headers";

async function getGoogleUser(code: string) {
  const tokenEndpoint = "https://oauth2.googleapis.com/token";

  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    client_secret: process.env.GOOGLE_CLIENT_SECRET!,
    code,
    grant_type: "authorization_code",
    redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/auth/google/callback`,
  });

  const tokenRes = await fetch(tokenEndpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  const tokenData = await tokenRes.json();

  if (!tokenRes.ok) {
    console.error("Token Error:", tokenData);
    throw new Error("Failed to get google token");
  }

  const userRes = await fetch(
    `https://www.googleapis.com/oauth2/v1/userinfo?alt=json&access_token=${tokenData.access_token}`,
    {
      headers: {
        Authorization: `Bearer ${tokenData.id_token}`,
      },
    }
  );

  const userData = await userRes.json();

  if (!userRes.ok) {
    console.error("User Info Error:", userData);
    throw new Error("Failed to get google user info");
  }

  return userData;
}

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(new URL("/login?error=no_code", req.url));
  }

  try {
    const googleUser = await getGoogleUser(code);

    // Check if user exists
    let user = await prisma.users.findUnique({
      where: { Email: googleUser.email },
      include: {
        userroles: {
          include: {
            roles: true,
          },
        },
      },
    });

    let isNewUser = false;

    if (!user) {
      // Create new user without role
      user = await prisma.users.create({
        data: {
          Email: googleUser.email,
          UserName: googleUser.name,
          PasswordHash: null, // No password for Google users
        },
        include: {
          userroles: {
            include: {
              roles: true,
            },
          },
        },
      });
      isNewUser = true;
    }

    // Check if user has a role assigned
    const userRole = user.userroles?.[0]?.roles?.RoleName;
    const needsRoleSelection = !userRole;

    // Generate JWT with role (or "Pending" if no role)
    const token = generateToken({
      userId: user.UserID,
      email: user.Email,
      userName: user.UserName,
      role: userRole || "Pending",
    });

    // Set cookie
    const cookieStore = await cookies();
    cookieStore.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    // Redirect to role selection if new user or no role
    if (isNewUser || needsRoleSelection) {
      return NextResponse.redirect(new URL("/select-role", req.url));
    }

    return NextResponse.redirect(new URL("/dashboard", req.url));

  } catch (error) {
    console.error("Google Auth Error:", error);
    return NextResponse.redirect(new URL("/login?error=auth_failed", req.url));
  }
}
