import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getVapidPublicKey } from "@/lib/push-notifications";

export async function GET() {
  try {
    const publicKey = getVapidPublicKey();
    return NextResponse.json({ publicKey });
  } catch (error) {
    console.error("Get VAPID key error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const subscription = await request.json();

    if (!subscription.endpoint || !subscription.keys) {
      return NextResponse.json(
        { error: "Invalid subscription data" },
        { status: 400 }
      );
    }

    // Check if subscription already exists
    const existing = await prisma.pushsubscriptions.findFirst({
      where: {
        UserID: session.userId,
        Endpoint: subscription.endpoint,
      },
    });

    if (existing) {
      // Update existing subscription
      await prisma.pushsubscriptions.update({
        where: { SubscriptionID: existing.SubscriptionID },
        data: {
          P256dh: subscription.keys.p256dh,
          Auth: subscription.keys.auth,
        },
      });
    } else {
      // Create new subscription
      await prisma.pushsubscriptions.create({
        data: {
          UserID: session.userId,
          Endpoint: subscription.endpoint,
          P256dh: subscription.keys.p256dh,
          Auth: subscription.keys.auth,
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Save push subscription error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { endpoint } = await request.json();

    if (!endpoint) {
      return NextResponse.json(
        { error: "Endpoint is required" },
        { status: 400 }
      );
    }

    await prisma.pushsubscriptions.deleteMany({
      where: {
        UserID: session.userId,
        Endpoint: endpoint,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete push subscription error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
