import { getDashboard } from "../services/dashboard.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getDashboardController = asyncHandler(async (req, res) => {
  const dashboard = await getDashboard(req.user.id);

  return res.status(200).json({
    status: "success",
    dashboard,
  });
});
