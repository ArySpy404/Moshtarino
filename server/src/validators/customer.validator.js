import { z } from "zod";
import {
  nonEmptyUpdate,
  objectIdSchema,
  optionalEmailSchema,
  paginationFields,
  phoneSchema,
} from "./common.validator.js";

const statusSchema = z.enum(["active", "inactive"]);

const customerFields = {
  name: z
    .string()
    .trim()
    .min(2, "Customer name must be at least 2 characters")
    .max(100, "Customer name must be at most 100 characters"),
  phone: phoneSchema,
  email: optionalEmailSchema,
  status: statusSchema,
};

const createCustomerSchema = z.object({
  ...customerFields,
  email: customerFields.email.default(""),
  status: customerFields.status.default("active"),
});

const updateCustomerSchema = nonEmptyUpdate(
  z.object({
    name: customerFields.name.optional(),
    phone: customerFields.phone.optional(),
    email: customerFields.email.optional(),
    status: customerFields.status.optional(),
  }),
);

const customerListQuerySchema = z.object({
  ...paginationFields,
  search: z.string().trim().max(100).default(""),
  status: z.enum(["all", "active", "inactive"]).default("all"),
  group: z.enum(["all", "new"]).default("all"),
  sortBy: z.enum(["createdAt", "name", "status"]).default("createdAt"),
  sortDir: z.enum(["asc", "desc"]).default("desc"),
});

const customerIdParamSchema = z.object({
  id: objectIdSchema,
});

export {
  createCustomerSchema,
  updateCustomerSchema,
  customerListQuerySchema,
  customerIdParamSchema,
};
