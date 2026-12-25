import * as settingsService from "../services/settings.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getSettings = asyncHandler(async (req, res) => {
  const settings = await settingsService.getSettings(req.user.id);

  return res.status(200).json({
    status: "success",
    settings,
  });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const settings = await settingsService.updateSettings(
    req.user.id,
    req.body,
  );

  return res.status(200).json({
    status: "success",
    settings,
  });
});

export const clearAllData = asyncHandler(async (req, res) => {
  const result = await settingsService.clearAllData(req.user.id);

  return res.status(200).json({
    status: "success",
    message: "All user data cleared successfully",
    settings: result.settings,
    deletedCounts: result.deletedCounts,
  });
});
