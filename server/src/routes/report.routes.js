import express from "express";
import { getReportController } from "../controllers/report.controller.js";
import { reportQuerySchema } from "../validators/report.validator.js";
import { validate } from "../middleware/validate.middleware.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get(
  "/",
  requireAuth,
  validate(reportQuerySchema, "query"),
  getReportController,
);

export default router;
