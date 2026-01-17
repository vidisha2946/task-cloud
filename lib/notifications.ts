import prisma from "@/lib/prisma";
import { notification_Type } from "@/generated/prisma/enums";

interface CreateNotificationParams {
  userId: number;
  type: notification_Type;
  title: string;
  message: string;
  relatedId?: number;
  relatedType?: string;
}

export async function createNotification(params: CreateNotificationParams) {
  const { userId, type, title, message, relatedId, relatedType } = params;

  // Check user preferences before creating notification
  const preferences = await prisma.notificationpreferences.findUnique({
    where: { UserID: userId },
  });

  // If preferences exist, check if this notification type is enabled
  if (preferences) {
    const typePreferenceMap: Record<notification_Type, keyof typeof preferences> = {
      TASK_ASSIGNED: "TaskAssigned",
      TASK_UPDATED: "TaskUpdated",
      TASK_COMMENTED: "TaskCommented",
      TASK_COMPLETED: "TaskUpdated",
      PROJECT_CREATED: "ProjectUpdated",
      PROJECT_UPDATED: "ProjectUpdated",
      MENTION: "TaskCommented",
      SYSTEM: "TaskAssigned", // System notifications always show
    };

    const prefKey = typePreferenceMap[type];
    if (prefKey && preferences[prefKey] === false) {
      return null; // User has disabled this notification type
    }
  }

  const notification = await prisma.notifications.create({
    data: {
      UserID: userId,
      Type: type,
      Title: title,
      Message: message,
      RelatedID: relatedId,
      RelatedType: relatedType,
    },
  });

  return notification;
}

export async function createBulkNotifications(
  userIds: number[],
  params: Omit<CreateNotificationParams, "userId">
) {
  const notifications = await Promise.all(
    userIds.map((userId) => createNotification({ ...params, userId }))
  );
  return notifications.filter(Boolean);
}

export async function getUserNotifications(userId: number, unreadOnly = false) {
  const where: Record<string, unknown> = { UserID: userId };
  if (unreadOnly) {
    where.IsRead = false;
  }

  return prisma.notifications.findMany({
    where,
    orderBy: { CreatedAt: "desc" },
    take: 50,
  });
}

export async function markNotificationAsRead(notificationId: number, userId: number) {
  return prisma.notifications.updateMany({
    where: {
      NotificationID: notificationId,
      UserID: userId,
    },
    data: { IsRead: true },
  });
}

export async function markAllNotificationsAsRead(userId: number) {
  return prisma.notifications.updateMany({
    where: {
      UserID: userId,
      IsRead: false,
    },
    data: { IsRead: true },
  });
}

export async function getUnreadCount(userId: number) {
  return prisma.notifications.count({
    where: {
      UserID: userId,
      IsRead: false,
    },
  });
}

export async function deleteNotification(notificationId: number, userId: number) {
  return prisma.notifications.deleteMany({
    where: {
      NotificationID: notificationId,
      UserID: userId,
    },
  });
}
