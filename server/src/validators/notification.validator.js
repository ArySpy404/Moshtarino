import { z } from "zod";
import { objectIdSchema, paginationFields } from "./common.validator.js";

export const notificationListQuerySchema = z.object({
  ...paginationFields,
  filter: z.enum(["all", "unread"]).default("all"),
});

export const notificationIdParamSchema = z.object({
  id: objectIdSchema,
});
