import express from "express";
import {
  listNotifications,
  getNotification,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  clearNotifications,
} from "../controllers/notification.controller.js";
import {
  notificationListQuerySchema,
  notificationIdParamSchema,
} from "../validators/notification.validator.js";
import { validate } from "../middleware/validate.middleware.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(requireAuth);

router
  .route("/")
  .get(validate(notificationListQuerySchema, "query"), listNotifications)
  .delete(clearNotifications);

router.patch("/read-all", markAllNotificationsRead);

router
  .route("/:id")
  .get(validate(notificationIdParamSchema, "params"), getNotification)
  .delete(validate(notificationIdParamSchema, "params"), deleteNotification);

router.patch(
  "/:id/read",
  validate(notificationIdParamSchema, "params"),
  markNotificationRead,
);

export default router;
