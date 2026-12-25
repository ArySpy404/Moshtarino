import Notification from "../models/notification.model.js";
import AppError from "../utils/AppError.js";
import { serializeNotification } from "../utils/serializers.js";

export async function createNotification(userId, data) {
  const notification = await Notification.create({
    userId,
    type: data.type,
    title: data.title,
    description: data.description ?? "",
    customerId: data.customerId ?? null,
    href: data.href ?? null,
  });

  return serializeNotification(notification);
}

export async function listNotifications(userId, query) {
  const { page, limit, filter } = query;
  const filterQuery = { userId };

  if (filter === "unread") {
    filterQuery.read = false;
  }

  const skip = (page - 1) * limit;

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filterQuery)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Notification.countDocuments(filterQuery),
    Notification.countDocuments({ userId, read: false }),
  ]);

  return {
    notifications: notifications.map(serializeNotification),
    unreadCount,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: skip + notifications.length < total,
      hasPreviousPage: page > 1,
    },
  };
}

export async function getNotification(userId, notificationId) {
  const notification = await Notification.findOne({
    _id: notificationId,
    userId,
  }).lean();

  if (!notification) {
    throw new AppError("Notification not found", 404);
  }

  return serializeNotification(notification);
}

export async function markNotificationRead(userId, notificationId) {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, userId },
    { $set: { read: true } },
    { returnDocument: "after" },
  ).lean();

  if (!notification) {
    throw new AppError("Notification not found", 404);
  }

  return serializeNotification(notification);
}

export async function markAllNotificationsRead(userId) {
  const result = await Notification.updateMany(
    { userId, read: false },
    { $set: { read: true } },
  );

  return { modifiedCount: result.modifiedCount };
}

export async function deleteNotification(userId, notificationId) {
  const notification = await Notification.findOneAndDelete({
    _id: notificationId,
    userId,
  }).lean();

  if (!notification) {
    throw new AppError("Notification not found", 404);
  }

  return serializeNotification(notification);
}

export async function clearNotifications(userId) {
  const result = await Notification.deleteMany({ userId });

  return { deletedCount: result.deletedCount };
}
