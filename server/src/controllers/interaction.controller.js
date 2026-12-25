import * as interactionService from "../services/interaction.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createInteraction = asyncHandler(async (req, res) => {
  const interaction = await interactionService.createInteraction(
    req.user.id,
    req.body,
    req.user.settings,
  );

  return res.status(201).json({
    status: "success",
    interaction,
  });
});

export const listInteractions = asyncHandler(async (req, res) => {
  const result = await interactionService.listInteractions(
    req.user.id,
    req.validatedQuery,
  );

  return res.status(200).json({
    status: "success",
    interactions: result.interactions,
    pagination: result.pagination,
  });
});

export const getInteraction = asyncHandler(async (req, res) => {
  const interaction = await interactionService.getInteraction(
    req.user.id,
    req.validatedParams.id,
  );

  return res.status(200).json({
    status: "success",
    interaction,
  });
});

export const updateInteraction = asyncHandler(async (req, res) => {
  const interaction = await interactionService.updateInteraction(
    req.user.id,
    req.validatedParams.id,
    req.body,
  );

  return res.status(200).json({
    status: "success",
    interaction,
  });
});

export const deleteInteraction = asyncHandler(async (req, res) => {
  const interaction = await interactionService.deleteInteraction(
    req.user.id,
    req.validatedParams.id,
  );

  return res.status(200).json({
    status: "success",
    message: "Interaction deleted successfully",
    interaction,
  });
});
