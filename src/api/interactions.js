import { apiRequest } from "./client";

export function listInteractions(query) {
  return apiRequest("/api/interactions", { query });
}

export function createInteraction(payload) {
  return apiRequest("/api/interactions", {
    method: "POST",
    body: payload,
  }).then((response) => response.interaction);
}

export function deleteInteraction(id) {
  return apiRequest(`/api/interactions/${encodeURIComponent(id)}`, {
    method: "DELETE",
  }).then((response) => response.interaction);
}
