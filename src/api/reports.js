import { apiRequest } from "./client";

export function getReport(range) {
  return apiRequest("/api/reports", { query: { range } }).then(
    (response) => response.report,
  );
}
