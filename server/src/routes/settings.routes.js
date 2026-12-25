import express from "express";
import {
  clearAllData,
  getSettings,
  updateSettings,
} from "../controllers/settings.controller.js";
import { updateSettingsSchema } from "../validators/settings.validator.js";
import { validate } from "../middleware/validate.middleware.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(requireAuth);

router
  .route("/")
  .get(getSettings)
  .patch(validate(updateSettingsSchema), updateSettings)
  .put(validate(updateSettingsSchema), updateSettings);

router.delete("/data", clearAllData);

export default router;
