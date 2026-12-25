import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import {
  createClient,
  makeUser,
  registerUser,
  startTestServer,
} from "../test-support/testEnv.js";

let ctx;

before(async () => {
  ctx = await startTestServer();
});

after(async () => {
  await ctx.close();
});

test("health endpoint responds successfully", async () => {
  const client = createClient(ctx.baseUrl);
  const response = await client.get("/api/health");

  assert.equal(response.status, 200);
  assert.equal(response.body.status, "success");
});

test("current user endpoint requires authentication", async () => {
  const client = createClient(ctx.baseUrl);
  const response = await client.get("/api/auth/me");

  assert.equal(response.status, 401);
  assert.equal(response.body.status, "fail");
  assert.equal(response.body.message, "Authentication required");
});

test("register rejects invalid input with structured errors", async () => {
  const client = createClient(ctx.baseUrl);
  const response = await client.post("/api/auth/register", {
    fullName: "A",
    email: "not-an-email",
    phone: "123",
    password: "short",
  });

  assert.equal(response.status, 400);
  assert.equal(response.body.status, "fail");
  assert.equal(response.body.message, "Validation failed");
  assert.ok(Array.isArray(response.body.errors));
  assert.ok(response.body.errors.length >= 4);
});

test("register hashes password, sets session cookie, and never exposes passwordHash", async () => {
  const client = createClient(ctx.baseUrl);
  const user = {
    ...makeUser("register"),
    fullName: "  Register User  ",
    email: `  ${makeUser("reg").email.toUpperCase()}  `,
    phone: "0912 123 4567",
  };

  const response = await client.post("/api/auth/register", user);

  assert.equal(response.status, 201);
  assert.equal(response.body.status, "success");
  assert.equal(response.body.user.fullName, "Register User");
  assert.equal(response.body.user.email, user.email.trim().toLowerCase());
  assert.equal(response.body.user.phone, "09121234567");
  assert.equal(response.body.user.settings.ownerName, "Register User");
  assert.ok(!JSON.stringify(response.body).includes("passwordHash"));

  const sessionCookie = response.setCookies.find((value) =>
    value.startsWith("moshtarino.sid="),
  );
  assert.ok(sessionCookie);
  assert.match(sessionCookie, /HttpOnly/i);

  const meResponse = await client.get("/api/auth/me");
  assert.equal(meResponse.status, 200);
  assert.equal(meResponse.body.user.id, response.body.user.id);
  assert.ok(!JSON.stringify(meResponse.body).includes("passwordHash"));
});

test("register rejects duplicate email and normalized duplicate phone", async () => {
  const { user } = await registerUser(
    createClient(ctx.baseUrl),
    "duplicate",
  );

  const emailClient = createClient(ctx.baseUrl);
  const duplicateEmail = await emailClient.post("/api/auth/register", {
    ...makeUser("duplicate-email"),
    email: user.email.toUpperCase(),
  });
  assert.equal(duplicateEmail.status, 409);

  const phoneClient = createClient(ctx.baseUrl);
  const formattedPhone = `${user.phone.slice(0, 4)} ${user.phone.slice(
    4,
    7,
  )} ${user.phone.slice(7)}`;
  const duplicatePhone = await phoneClient.post("/api/auth/register", {
    ...makeUser("duplicate-phone"),
    phone: formattedPhone,
  });
  assert.equal(duplicatePhone.status, 409);
});

test("login rejects wrong password and unknown identifiers consistently", async () => {
  const { user } = await registerUser(createClient(ctx.baseUrl), "wrongpass");
  const client = createClient(ctx.baseUrl);

  const wrongPassword = await client.post("/api/auth/login", {
    email: user.email,
    password: "WrongPassword123!",
  });
  assert.equal(wrongPassword.status, 401);
  assert.equal(wrongPassword.body.message, "Invalid credentials");

  const unknown = await client.post("/api/auth/login", {
    email: "nobody@example.com",
    password: "Password123!",
  });
  assert.equal(unknown.status, 401);
  assert.equal(unknown.body.message, "Invalid credentials");
});

test("login works with email, identifier, and phone, and regenerates session", async () => {
  const user = makeUser("login");
  const client = createClient(ctx.baseUrl);
  const registerResponse = await client.post("/api/auth/register", user);
  assert.equal(registerResponse.status, 201);
  const firstCookie = client.getCookie();

  const emailLogin = await client.post("/api/auth/login", {
    email: `  ${user.email.toUpperCase()}  `,
    password: user.password,
  });
  assert.equal(emailLogin.status, 200);
  assert.equal(emailLogin.body.user.email, user.email);
  assert.ok(!JSON.stringify(emailLogin.body).includes("passwordHash"));

  const regeneratedCookie = client.getCookie();
  assert.ok(regeneratedCookie);
  assert.notEqual(regeneratedCookie, firstCookie);

  const identifierLogin = await createClient(ctx.baseUrl).post(
    "/api/auth/login",
    {
      identifier: user.phone,
      password: user.password,
    },
  );
  assert.equal(identifierLogin.status, 200);
  assert.equal(identifierLogin.body.user.id, registerResponse.body.user.id);

  const phoneFieldLogin = await createClient(ctx.baseUrl).post(
    "/api/auth/login",
    {
      phone: `${user.phone.slice(0, 4)} ${user.phone.slice(4)}`,
      password: user.password,
    },
  );
  assert.equal(phoneFieldLogin.status, 200);
});

test("logout destroys the session and clears the cookie", async () => {
  const client = createClient(ctx.baseUrl);
  const { response } = await registerUser(client, "logout");
  assert.equal(response.status, 201);
  assert.ok(client.getCookie());

  const logoutResponse = await client.post("/api/auth/logout");
  assert.equal(logoutResponse.status, 200);
  assert.equal(logoutResponse.body.status, "success");
  assert.equal(client.getCookie(), "");

  const meResponse = await client.get("/api/auth/me");
  assert.equal(meResponse.status, 401);
});

test("malformed JSON and unknown routes return JSON errors", async () => {
  const client = createClient(ctx.baseUrl);

  const badJson = await client.request("POST", "/api/auth/login", undefined, {
    rawBody: '{"email": ',
  });
  assert.equal(badJson.status, 400);
  assert.equal(badJson.body.message, "Invalid JSON payload");

  const missing = await client.get("/api/does-not-exist");
  assert.equal(missing.status, 404);
  assert.equal(missing.body.status, "fail");
  assert.equal(missing.body.message, "Route not found");
});

test("tampered or unknown session cookie is treated as unauthenticated", async () => {
  const client = createClient(ctx.baseUrl);
  const response = await client.get("/api/auth/me", {
    headers: { Cookie: "moshtarino.sid=s%3Ainvalid-session" },
  });

  assert.equal(response.status, 401);
});
