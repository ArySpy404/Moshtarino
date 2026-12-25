import { once } from "node:events";
import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config({ quiet: true });

const baseMongoUri = process.env.MONGO_URI;

if (!baseMongoUri) {
  throw new Error("MONGO_URI is required to run tests");
}

function buildTestMongoUri(uri, suffix) {
  const [base, query] = uri.split("?");
  const schemeEnd = base.indexOf("://") + 3;
  const slashIndex = base.indexOf("/", schemeEnd);

  if (slashIndex === -1) {
    return `${base}/minicrm_test_${suffix}${query ? `?${query}` : ""}`;
  }

  const configuredDb = base.slice(slashIndex + 1) || "minicrm";
  const safeDb = `${configuredDb}_test_${suffix}`.replace(
    /[^a-zA-Z0-9_-]/g,
    "_",
  );

  return `${base.slice(0, slashIndex + 1)}${safeDb}${query ? `?${query}` : ""}`;
}

const testSuffix = `${process.pid}_${Date.now()}_${Math.random()
  .toString(36)
  .slice(2, 8)}`;

process.env.MONGO_URI = buildTestMongoUri(baseMongoUri, testSuffix);
process.env.NODE_ENV = "test";
process.env.SESSION_SECRET =
  "test-session-secret-moshtarino-0123456789abcdef";
process.env.CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";
process.env.AUTH_RATE_LIMIT_MAX =
  process.env.TEST_AUTH_RATE_LIMIT_MAX || "1000";
process.env.AUTH_RATE_LIMIT_WINDOW_MS =
  process.env.TEST_AUTH_RATE_LIMIT_WINDOW_MS || "60000";

const SESSION_COOKIE_NAME = "moshtarino.sid";

let counter = 0;

export function uniqueEmail(prefix = "user") {
  counter += 1;
  return `${prefix}.${Date.now()}.${process.pid}.${counter}@example.com`;
}

export function uniquePhone() {
  counter += 1;
  const digits = String(
    1000000 + ((Date.now() + counter * 7919) % 8999999),
  ).padStart(7, "0");
  return `0912${digits}`;
}

export function makeUser(prefix = "user") {
  return {
    fullName: `${prefix} User`,
    email: uniqueEmail(prefix),
    phone: uniquePhone(),
    password: "Password123!",
  };
}

export function createClient(baseUrl) {
  let cookie = "";

  function applySetCookies(setCookies) {
    for (const raw of setCookies) {
      const [pair] = raw.split(";");
      const eqIndex = pair.indexOf("=");
      if (eqIndex === -1) continue;

      const name = pair.slice(0, eqIndex).trim();
      if (name !== SESSION_COOKIE_NAME) continue;

      const value = pair.slice(eqIndex + 1).trim();
      const lower = raw.toLowerCase();

      if (!value || lower.includes("max-age=0")) {
        cookie = "";
      } else {
        cookie = pair.trim();
      }
    }
  }

  async function request(
    method,
    path,
    body,
    { rawBody, headers: extraHeaders } = {},
  ) {
    const headers = { Accept: "application/json", ...extraHeaders };
    let payload;

    if (rawBody !== undefined) {
      payload = rawBody;
      headers["Content-Type"] = "application/json";
    } else if (body !== undefined) {
      payload = JSON.stringify(body);
      headers["Content-Type"] = "application/json";
    }

    if (cookie) {
      headers.Cookie = cookie;
    }

    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: payload,
    });

    const setCookies =
      typeof response.headers.getSetCookie === "function"
        ? response.headers.getSetCookie()
        : response.headers.get("set-cookie")
          ? [response.headers.get("set-cookie")]
          : [];

    applySetCookies(setCookies);

    const text = await response.text();
    let parsed = null;

    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = text;
      }
    }

    return {
      status: response.status,
      body: parsed,
      headers: response.headers,
      setCookies,
    };
  }

  return {
    request,
    get: (path, options) => request("GET", path, undefined, options),
    post: (path, body, options) => request("POST", path, body, options),
    patch: (path, body, options) => request("PATCH", path, body, options),
    put: (path, body, options) => request("PUT", path, body, options),
    delete: (path, options) => request("DELETE", path, undefined, options),
    getCookie: () => cookie,
    clearCookie: () => {
      cookie = "";
    },
  };
}

export async function startTestServer() {
  const { default: app } = await import("../src/app.js");
  const { sessionStore } = await import("../src/config/session.js");

  await mongoose.connect(process.env.MONGO_URI);

  const httpServer = app.listen(0);
  await once(httpServer, "listening");
  const { port } = httpServer.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  let closed = false;

  return {
    baseUrl,
    async close() {
      if (closed) return;
      closed = true;

      await new Promise((resolve) => httpServer.close(resolve));
      await sessionStore.close();

      if (mongoose.connection.readyState === 1) {
        await mongoose.connection.dropDatabase();
      }

      await mongoose.disconnect();
    },
  };
}

export async function registerUser(
  client,
  prefix = "user",
  overrides = {},
) {
  const user = { ...makeUser(prefix), ...overrides };
  const response = await client.post("/api/auth/register", user);
  return { user, response };
}
