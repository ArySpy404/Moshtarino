import { apiRequest } from "./client";

export function getSettings() {
  return apiRequest("/api/settings").then((response) => response.settings);
}

export function updateSettings(payload) {
  return apiRequest("/api/settings", {
    method: "PATCH",
    body: payload,
  }).then((response) => response.settings);
}

export function clearAllData() {
  return apiRequest("/api/settings/data", { method: "DELETE" }).then(
    (response) => ({
      settings: response.settings,
      deletedCounts: response.deletedCounts,
    }),
  );
}
