import { z } from "zod";
import {
  optionalPhoneSchema,
  phoneSchema,
  requiredEmailSchema,
} from "./common.validator.js";

const fullNameSchema = z
  .string()
  .trim()
  .min(2, "Full name must be at least 2 characters")
  .max(50, "Full name must be at most 50 characters");

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password must be at most 128 characters");

const registerSchema = z.object({
  fullName: fullNameSchema,
  email: requiredEmailSchema,
  phone: phoneSchema,
  password: passwordSchema,
});

const loginSchema = z
  .object({
    identifier: z.string().trim().min(1).max(254).optional(),
    email: z.string().trim().min(1).max(254).optional(),
    phone: optionalPhoneSchema.refine((value) => value.length > 0, {
      message: "Invalid phone number",
    }).optional(),
    password: z
      .string()
      .min(1, "Password is required")
      .max(128, "Password must be at most 128 characters"),
  })
  .refine((data) => Boolean(data.identifier || data.email || data.phone), {
    message: "Email, phone, or identifier is required",
    path: ["identifier"],
  });

export { registerSchema, loginSchema };
