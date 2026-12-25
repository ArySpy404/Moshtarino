import { getReport } from "../services/report.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getReportController = asyncHandler(async (req, res) => {
  const report = await getReport(req.user.id, req.validatedQuery);

  return res.status(200).json({
    status: "success",
    report,
  });
});
