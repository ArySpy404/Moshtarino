import { apiRequest } from "./client";

export function listNotifications(query) {
  return apiRequest("/api/notifications", { query });
}

export function markNotificationRead(id) {
  return apiRequest(`/api/notifications/${encodeURIComponent(id)}/read`, {
    method: "PATCH",
  }).then((response) => response.notification);
}

export function markAllNotificationsRead() {
  return apiRequest("/api/notifications/read-all", { method: "PATCH" });
}

export function deleteNotification(id) {
  return apiRequest(`/api/notifications/${encodeURIComponent(id)}`, {
    method: "DELETE",
  }).then((response) => response.notification);
}

export function clearNotifications() {
  return apiRequest("/api/notifications", { method: "DELETE" });
}
