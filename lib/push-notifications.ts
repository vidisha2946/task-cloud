import webpush from "web-push";
import prisma from "@/lib/prisma";

// Generate VAPID keys once and store them in environment variables
// Run: npx web-push generate-vapid-keys
const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || "";
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || "";
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || "mailto:admin@taskcloud.com";

if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
}

interface PushPayload {
  title: string;
  message: string;
  url?: string;
  notificationId?: number;
  tag?: string;
}

export async function sendPushNotification(userId: number, payload: PushPayload) {
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
    console.warn("VAPID keys not configured. Push notifications disabled.");
    return;
  }

  // Check if user has push notifications enabled
  const preferences = await prisma.notificationpreferences.findUnique({
    where: { UserID: userId },
  });

  if (preferences && !preferences.PushNotifications) {
    return; // User has disabled push notifications
  }

  // Get all push subscriptions for this user
  const subscriptions = await prisma.pushsubscriptions.findMany({
    where: { UserID: userId },
  });

  const notificationPayload = JSON.stringify(payload);

  // Send to all subscriptions
  const results = await Promise.allSettled(
    subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.Endpoint,
            keys: {
              p256dh: sub.P256dh,
              auth: sub.Auth,
            },
          },
          notificationPayload
        );
      } catch (error: unknown) {
        // If subscription is no longer valid, remove it
        const webPushError = error as { statusCode?: number };
        if (webPushError.statusCode === 404 || webPushError.statusCode === 410) {
          await prisma.pushsubscriptions.delete({
            where: { SubscriptionID: sub.SubscriptionID },
          });
        }
        throw error;
      }
    })
  );

  return results;
}

export async function sendBulkPushNotifications(
  userIds: number[],
  payload: PushPayload
) {
  const results = await Promise.allSettled(
    userIds.map((userId) => sendPushNotification(userId, payload))
  );
  return results;
}

export function getVapidPublicKey() {
  return VAPID_PUBLIC_KEY;
}
