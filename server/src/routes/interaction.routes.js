import express from "express";
import {
  createInteraction,
  listInteractions,
  getInteraction,
  updateInteraction,
  deleteInteraction,
} from "../controllers/interaction.controller.js";
import {
  createInteractionSchema,
  updateInteractionSchema,
  interactionListQuerySchema,
  interactionIdParamSchema,
} from "../validators/interaction.validator.js";
import { validate } from "../middleware/validate.middleware.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(requireAuth);

router
  .route("/")
  .post(validate(createInteractionSchema), createInteraction)
  .get(validate(interactionListQuerySchema, "query"), listInteractions);

router
  .route("/:id")
  .get(validate(interactionIdParamSchema, "params"), getInteraction)
  .patch(
    validate(interactionIdParamSchema, "params"),
    validate(updateInteractionSchema),
    updateInteraction,
  )
  .put(
    validate(interactionIdParamSchema, "params"),
    validate(updateInteractionSchema),
    updateInteraction,
  )
  .delete(validate(interactionIdParamSchema, "params"), deleteInteraction);

export default router;
