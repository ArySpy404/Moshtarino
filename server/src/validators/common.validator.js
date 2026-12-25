import { z } from "zod";
import { isValidPhone, normalizePhone } from "../utils/phone.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid identifier");

export const requiredEmailSchema = z
  .string()
  .trim()
  .max(254)
  .toLowerCase()
  .pipe(z.email({ message: "Invalid email address" }));

export const optionalEmailSchema = z
  .string()
  .trim()
  .max(254)
  .toLowerCase()
  .refine((value) => value === "" || EMAIL_PATTERN.test(value), {
    message: "Invalid email address",
  });

export const phoneSchema = z
  .string()
  .trim()
  .transform((value) => normalizePhone(value))
  .refine((value) => isValidPhone(value), {
    message: "Invalid phone number",
  });

export const optionalPhoneSchema = z
  .string()
  .trim()
  .transform((value) => normalizePhone(value))
  .refine((value) => value === "" || isValidPhone(value), {
    message: "Invalid phone number",
  });

export const dateSchema = z
  .string()
  .trim()
  .refine((value) => !Number.isNaN(new Date(value).getTime()), {
    message: "Invalid date",
  })
  .transform((value) => new Date(value));

export const paginationFields = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
};

export const nonEmptyUpdate = (schema) =>
  schema.refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });
