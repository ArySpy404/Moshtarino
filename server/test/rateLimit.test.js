import { after, before, test } from "node:test";
import assert from "node:assert/strict";

process.env.TEST_AUTH_RATE_LIMIT_MAX = "5";
process.env.TEST_AUTH_RATE_LIMIT_WINDOW_MS = "60000";

const { createClient, startTestServer } = await import(
  "../test-support/testEnv.js"
);

let ctx;

before(async () => {
  ctx = await startTestServer();
});

after(async () => {
  await ctx.close();
});

test("authentication endpoints are rate limited", async () => {
  const client = createClient(ctx.baseUrl);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const response = await client.post("/api/auth/login", {
      email: "nobody@example.com",
      password: "wrong-password",
    });
    assert.equal(response.status, 401);
  }

  const blocked = await client.post("/api/auth/login", {
    email: "nobody@example.com",
    password: "wrong-password",
  });

  assert.equal(blocked.status, 429);
  assert.equal(blocked.body.status, "fail");
  assert.match(blocked.body.message, /Too many authentication attempts/i);
});
