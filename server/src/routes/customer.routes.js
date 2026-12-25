import express from "express";
import {
  createCustomer,
  listCustomers,
  getCustomer,
  updateCustomer,
  deleteCustomer,
} from "../controllers/customer.controller.js";
import {
  createCustomerSchema,
  updateCustomerSchema,
  customerListQuerySchema,
  customerIdParamSchema,
} from "../validators/customer.validator.js";
import { validate } from "../middleware/validate.middleware.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(requireAuth);

router
  .route("/")
  .post(validate(createCustomerSchema), createCustomer)
  .get(validate(customerListQuerySchema, "query"), listCustomers);

router
  .route("/:id")
  .get(validate(customerIdParamSchema, "params"), getCustomer)
  .patch(
    validate(customerIdParamSchema, "params"),
    validate(updateCustomerSchema),
    updateCustomer,
  )
  .put(
    validate(customerIdParamSchema, "params"),
    validate(updateCustomerSchema),
    updateCustomer,
  )
  .delete(validate(customerIdParamSchema, "params"), deleteCustomer);

export default router;
