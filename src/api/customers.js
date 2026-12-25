import { apiRequest } from "./client";

export function listCustomers(query) {
  return apiRequest("/api/customers", { query });
}

export function createCustomer(payload) {
  return apiRequest("/api/customers", {
    method: "POST",
    body: payload,
  }).then((response) => response.customer);
}

export function updateCustomer(id, payload) {
  return apiRequest(`/api/customers/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: payload,
  }).then((response) => response.customer);
}

export function deleteCustomer(id) {
  return apiRequest(`/api/customers/${encodeURIComponent(id)}`, {
    method: "DELETE",
  }).then((response) => response.customer);
}
