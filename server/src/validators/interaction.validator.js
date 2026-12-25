import { z } from "zod";
import {
  dateSchema,
  nonEmptyUpdate,
  objectIdSchema,
  paginationFields,
} from "./common.validator.js";

const interactionTypes = ["call", "meeting", "message", "email"];

const interactionFields = {
  customerId: objectIdSchema,
  type: z.enum(interactionTypes),
  note: z
    .string()
    .trim()
    .max(600, "Note must be at most 600 characters"),
  date: dateSchema,
};

const createInteractionSchema = z.object({
  ...interactionFields,
  note: interactionFields.note.default(""),
});

const updateInteractionSchema = nonEmptyUpdate(
  z.object({
    customerId: interactionFields.customerId.optional(),
    type: interactionFields.type.optional(),
    note: interactionFields.note.optional(),
    date: interactionFields.date.optional(),
  }),
);

const interactionListQuerySchema = z.object({
  ...paginationFields,
  search: z.string().trim().max(100).default(""),
  type: z.enum(["all", ...interactionTypes]).default("all"),
  customerId: z
    .union([z.literal("all"), objectIdSchema])
    .optional()
    .default("all"),
  sortDir: z.enum(["asc", "desc"]).default("desc"),
});

const interactionIdParamSchema = z.object({
  id: objectIdSchema,
});

export {
  interactionTypes,
  createInteractionSchema,
  updateInteractionSchema,
  interactionListQuerySchema,
  interactionIdParamSchema,
};
