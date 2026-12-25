import { apiRequest } from "./client";

export function getMe() {
  return apiRequest("/api/auth/me").then((response) => response.user);
}

export function login(payload) {
  return apiRequest("/api/auth/login", {
    method: "POST",
    body: payload,
  }).then((response) => response.user);
}

export function register(payload) {
  return apiRequest("/api/auth/register", {
    method: "POST",
    body: payload,
  }).then((response) => response.user);
}

export function logout() {
  return apiRequest("/api/auth/logout", { method: "POST" });
}
