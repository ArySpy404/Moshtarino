const configuredBase = import.meta.env.VITE_API_BASE_URL?.trim();

export const API_BASE_URL = (
  configuredBase || "http://localhost:5000"
).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, { status = 0, errors = [], cause } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
    this.cause = cause;
  }
}

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

function notifyUnauthorized(details) {
  if (typeof unauthorizedHandler === "function") {
    unauthorizedHandler(details);
  }
}

function resolveBaseUrl() {
  if (/^https?:\/\//i.test(API_BASE_URL)) {
    return API_BASE_URL;
  }

  const path = API_BASE_URL.startsWith("/")
    ? API_BASE_URL
    : `/${API_BASE_URL}`;

  return `${window.location.origin}${path}`;
}

function buildUrl(path, query) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${resolveBaseUrl()}${normalizedPath}`);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }

  return url.toString();
}

export async function apiRequest(
  path,
  { method = "GET", body, query, signal } = {},
) {
  let response;

  try {
    response = await fetch(buildUrl(path, query), {
      method,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(body !== undefined
          ? { "Content-Type": "application/json" }
          : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err?.name === "AbortError") throw err;

    throw new ApiError("Network request failed", {
      status: 0,
      cause: err,
    });
  }

  const text = await response.text();
  let payload = null;

  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const error = new ApiError(
      payload?.message || `Request failed with status ${response.status}`,
      {
        status: response.status,
        errors: Array.isArray(payload?.errors) ? payload.errors : [],
      },
    );

    if (response.status === 401) {
      notifyUnauthorized({ path, message: payload?.message ?? "" });
    }

    throw error;
  }

  return payload;
}
