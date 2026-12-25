import * as notificationService from "../services/notification.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listNotifications = asyncHandler(async (req, res) => {
  const result = await notificationService.listNotifications(
    req.user.id,
    req.validatedQuery,
  );

  return res.status(200).json({
    status: "success",
    notifications: result.notifications,
    unreadCount: result.unreadCount,
    pagination: result.pagination,
  });
});

export const getNotification = asyncHandler(async (req, res) => {
  const notification = await notificationService.getNotification(
    req.user.id,
    req.validatedParams.id,
  );

  return res.status(200).json({
    status: "success",
    notification,
  });
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  const notification = await notificationService.markNotificationRead(
    req.user.id,
    req.validatedParams.id,
  );

  return res.status(200).json({
    status: "success",
    notification,
  });
});

export const markAllNotificationsRead = asyncHandler(async (req, res) => {
  const result = await notificationService.markAllNotificationsRead(req.user.id);

  return res.status(200).json({
    status: "success",
    message: "All notifications marked as read",
    modifiedCount: result.modifiedCount,
  });
});

export const deleteNotification = asyncHandler(async (req, res) => {
  const notification = await notificationService.deleteNotification(
    req.user.id,
    req.validatedParams.id,
  );

  return res.status(200).json({
    status: "success",
    message: "Notification deleted successfully",
    notification,
  });
});

export const clearNotifications = asyncHandler(async (req, res) => {
  const result = await notificationService.clearNotifications(req.user.id);

  return res.status(200).json({
    status: "success",
    message: "Notifications cleared successfully",
    deletedCount: result.deletedCount,
  });
});
