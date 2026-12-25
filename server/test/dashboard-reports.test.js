import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import {
  createClient,
  registerUser,
  startTestServer,
  uniquePhone,
} from "../test-support/testEnv.js";

let ctx;

before(async () => {
  ctx = await startTestServer();
});

after(async () => {
  await ctx.close();
});

async function createAuthedClient(prefix) {
  const client = createClient(ctx.baseUrl);
  const { response } = await registerUser(client, prefix);
  assert.equal(response.status, 201);
  return client;
}

async function createCustomer(client, overrides = {}) {
  const response = await client.post("/api/customers", {
    name: "Dashboard Customer",
    phone: uniquePhone(),
    ...overrides,
  });
  assert.equal(response.status, 201);
  return response.body.customer;
}

async function createInteraction(client, customerId, overrides = {}) {
  const response = await client.post("/api/interactions", {
    customerId,
    type: "call",
    note: "Dashboard interaction",
    date: new Date().toISOString(),
    ...overrides,
  });
  assert.equal(response.status, 201);
  return response.body.interaction;
}

test("dashboard requires authentication", async () => {
  const client = createClient(ctx.baseUrl);
  assert.equal((await client.get("/api/dashboard")).status, 401);
});

test("dashboard returns real empty data for a new user", async () => {
  const client = await createAuthedClient("dashboard-empty");
  const response = await client.get("/api/dashboard");

  assert.equal(response.status, 200);
  assert.equal(response.body.status, "success");
  const dashboard = response.body.dashboard;

  assert.deepEqual(dashboard.stats, {
    totalCustomers: 0,
    activeCustomers: 0,
    inactiveCustomers: 0,
    newCustomersLast30Days: 0,
    totalInteractions: 0,
  });
  assert.deepEqual(dashboard.recentCustomers, []);
  assert.deepEqual(dashboard.recentInteractions, []);
  assert.equal(dashboard.customerGrowth.length, 6);
  assert.ok(dashboard.customerGrowth.every((item) => item.count === 0));
  assert.deepEqual(
    dashboard.interactionTypeBreakdown.map((item) => item.count),
    [0, 0, 0, 0],
  );
});

test("dashboard aggregates real stats, recent records, growth, and type breakdown", async () => {
  const client = await createAuthedClient("dashboard-real");
  const otherClient = await createAuthedClient("dashboard-other");

  const activeCustomer = await createCustomer(client, {
    name: "Active Customer",
    status: "active",
  });
  const inactiveCustomer = await createCustomer(client, {
    name: "Inactive Customer",
    status: "inactive",
  });
  await createCustomer(otherClient, { name: "Other User Customer" });

  await createInteraction(client, activeCustomer.id, { type: "call" });
  await createInteraction(client, activeCustomer.id, { type: "call" });
  await createInteraction(client, inactiveCustomer.id, { type: "meeting" });
  await createInteraction(client, inactiveCustomer.id, { type: "email" });
  await createInteraction(otherClient, (
    await createCustomer(otherClient, { name: "Other Interaction Target" })
  ).id);

  const response = await client.get("/api/dashboard");
  assert.equal(response.status, 200);
  const dashboard = response.body.dashboard;

  assert.deepEqual(dashboard.stats, {
    totalCustomers: 2,
    activeCustomers: 1,
    inactiveCustomers: 1,
    newCustomersLast30Days: 2,
    totalInteractions: 4,
  });

  assert.equal(dashboard.recentCustomers.length, 2);
  assert.ok(
    dashboard.recentCustomers.every((item) => item.id !== undefined),
  );
  assert.equal(dashboard.recentInteractions.length, 4);

  const growthTotal = dashboard.customerGrowth.reduce(
    (sum, item) => sum + item.count,
    0,
  );
  assert.equal(growthTotal, 2);

  const breakdown = Object.fromEntries(
    dashboard.interactionTypeBreakdown.map((item) => [item.type, item.count]),
  );
  assert.equal(breakdown.call, 2);
  assert.equal(breakdown.meeting, 1);
  assert.equal(breakdown.email, 1);
  assert.equal(breakdown.message, 0);

  const otherDashboard = await otherClient.get("/api/dashboard");
  assert.equal(otherDashboard.body.dashboard.stats.totalCustomers, 2);
  assert.equal(otherDashboard.body.dashboard.stats.totalInteractions, 1);
});

test("reports return real KPIs, series, breakdown, and top customers", async () => {
  const client = await createAuthedClient("reports-real");
  const otherClient = await createAuthedClient("reports-other");

  const topCustomer = await createCustomer(client, { name: "Top Customer" });
  const secondCustomer = await createCustomer(client, { name: "Second Customer" });
  await createCustomer(client, { name: "No Interaction" });
  await createCustomer(otherClient, { name: "Other User Customer" });

  const now = new Date().toISOString();
  await createInteraction(client, topCustomer.id, { type: "call", date: now });
  await createInteraction(client, topCustomer.id, { type: "meeting", date: now });
  await createInteraction(client, secondCustomer.id, { type: "email", date: now });

  const reportResponse = await client.get("/api/reports?range=30");
  assert.equal(reportResponse.status, 200);
  assert.equal(reportResponse.body.status, "success");
  const report = reportResponse.body.report;

  assert.equal(report.range, "30");
  assert.equal(report.days, 30);
  assert.equal(report.kpis.totalCustomers, 3);
  assert.equal(report.kpis.activeCustomers, 3);
  assert.equal(report.kpis.inactiveCustomers, 0);
  assert.equal(report.kpis.totalInteractions, 3);
  assert.equal(report.kpis.rangeCustomers, 3);
  assert.equal(report.kpis.rangeInteractions, 3);

  assert.equal(report.customerSeries.length, 6);
  assert.equal(
    report.customerSeries.reduce((sum, item) => sum + item.count, 0),
    3,
  );
  assert.equal(report.interactionSeries.length, 6);
  assert.equal(
    report.interactionSeries.reduce((sum, item) => sum + item.count, 0),
    3,
  );

  const breakdown = Object.fromEntries(
    report.typeBreakdown.map((item) => [item.type, item.count]),
  );
  assert.deepEqual(breakdown, {
    call: 1,
    meeting: 1,
    message: 0,
    email: 1,
  });

  assert.equal(report.topCustomers.length, 2);
  assert.equal(report.topCustomers[0].customer.id, topCustomer.id);
  assert.equal(report.topCustomers[0].count, 2);
  assert.equal(report.topCustomers[1].customer.id, secondCustomer.id);
  assert.equal(report.topCustomers[1].count, 1);

  const sevenDay = await client.get("/api/reports?range=7");
  assert.equal(sevenDay.status, 200);
  assert.equal(sevenDay.body.report.customerSeries.length, 7);
  assert.equal(sevenDay.body.report.interactionSeries.length, 7);

  const allTime = await client.get("/api/reports?range=all");
  assert.equal(allTime.status, 200);
  assert.equal(allTime.body.report.days, null);
  assert.ok(allTime.body.report.customerSeries.length >= 1);

  const invalidRange = await client.get("/api/reports?range=365");
  assert.equal(invalidRange.status, 400);
});

test("reports require authentication", async () => {
  const client = createClient(ctx.baseUrl);
  assert.equal((await client.get("/api/reports")).status, 401);
});
