import { z } from "zod";
import {
  nonEmptyUpdate,
  optionalEmailSchema,
  optionalPhoneSchema,
} from "./common.validator.js";

const updateSettingsSchema = nonEmptyUpdate(
  z.object({
    ownerName: z
      .string()
      .trim()
      .max(60, "Owner name must be at most 60 characters")
      .optional(),
    businessName: z
      .string()
      .trim()
      .max(80, "Business name must be at most 80 characters")
      .optional(),
    email: optionalEmailSchema.optional(),
    phone: optionalPhoneSchema.optional(),
    notifyOnCustomer: z.boolean().optional(),
    notifyOnInteraction: z.boolean().optional(),
  }),
);

export { updateSettingsSchema };
