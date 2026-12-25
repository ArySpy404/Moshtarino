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
  const { user, response } = await registerUser(client, prefix);
  assert.equal(response.status, 201);
  return { client, user };
}

async function createCustomer(client, overrides = {}) {
  const response = await client.post("/api/customers", {
    name: "Notification Customer",
    phone: uniquePhone(),
    ...overrides,
  });
  assert.equal(response.status, 201);
  return response.body.customer;
}

async function createInteraction(client, customerId) {
  const response = await client.post("/api/interactions", {
    customerId,
    type: "call",
    note: "Notification interaction",
    date: new Date().toISOString(),
  });
  assert.equal(response.status, 201);
  return response.body.interaction;
}

test("settings can be read and updated with validation and isolation", async () => {
  const { client, user } = await createAuthedClient("settings");
  const { client: otherClient, user: otherUser } =
    await createAuthedClient("settings-other");

  const initial = await client.get("/api/settings");
  assert.equal(initial.status, 200);
  assert.deepEqual(initial.body.settings, {
    ownerName: user.fullName,
    businessName: "",
    email: "",
    phone: "",
    notifyOnCustomer: true,
    notifyOnInteraction: true,
  });

  const updated = await client.patch("/api/settings", {
    ownerName: "Updated Owner",
    businessName: "Updated Business",
    email: "  Owner@Example.COM  ",
    phone: "۰۲۱ ۱۲۳۴ ۵۶۷۸",
    notifyOnCustomer: false,
    notifyOnInteraction: false,
  });
  assert.equal(updated.status, 200);
  assert.deepEqual(updated.body.settings, {
    ownerName: "Updated Owner",
    businessName: "Updated Business",
    email: "owner@example.com",
    phone: "02112345678",
    notifyOnCustomer: false,
    notifyOnInteraction: false,
  });

  const persisted = await client.get("/api/settings");
  assert.equal(persisted.body.settings.businessName, "Updated Business");
  assert.equal(persisted.body.settings.notifyOnCustomer, false);

  const otherSettings = await otherClient.get("/api/settings");
  assert.equal(otherSettings.body.settings.ownerName, otherUser.fullName);

  const invalid = await client.patch("/api/settings", {
    businessName: "x".repeat(81),
    email: "broken-email",
    phone: "abc",
  });
  assert.equal(invalid.status, 400);
  assert.equal(invalid.body.message, "Validation failed");

  const empty = await client.patch("/api/settings", {});
  assert.equal(empty.status, 400);

  assert.equal((await createClient(ctx.baseUrl).get("/api/settings")).status, 401);
});

test("notification preferences control creation, and notification actions work", async () => {
  const { client } = await createAuthedClient("notifications");
  const { client: stranger } = await createAuthedClient("notifications-other");

  const disabled = await client.patch("/api/settings", {
    notifyOnCustomer: false,
    notifyOnInteraction: false,
  });
  assert.equal(disabled.status, 200);

  const silentCustomer = await createCustomer(client, {
    name: "Silent Customer",
  });
  await createInteraction(client, silentCustomer.id);

  const none = await client.get("/api/notifications");
  assert.equal(none.status, 200);
  assert.equal(none.body.notifications.length, 0);
  assert.equal(none.body.unreadCount, 0);

  const enabled = await client.patch("/api/settings", {
    notifyOnCustomer: true,
    notifyOnInteraction: true,
  });
  assert.equal(enabled.status, 200);

  const customer = await createCustomer(client, { name: "Noisy Customer" });
  const interaction = await createInteraction(client, customer.id);

  const list = await client.get("/api/notifications?limit=100");
  assert.equal(list.status, 200);
  assert.equal(list.body.notifications.length, 2);
  assert.equal(list.body.unreadCount, 2);
  assert.equal(list.body.pagination.total, 2);

  const customerNotification = list.body.notifications.find(
    (item) => item.type === "customer",
  );
  const interactionNotification = list.body.notifications.find(
    (item) => item.type === "interaction",
  );
  assert.ok(customerNotification);
  assert.ok(interactionNotification);
  assert.equal(customerNotification.customerId, customer.id);
  assert.equal(interactionNotification.customerId, customer.id);
  assert.equal(customerNotification.read, false);
  assert.equal(customerNotification.href, "/dashboard/customers");
  assert.equal(interactionNotification.href, "/dashboard/interactions");
  assert.equal(interaction.id !== undefined, true);

  const unreadOnly = await client.get(
    "/api/notifications?filter=unread&limit=100",
  );
  assert.equal(unreadOnly.body.pagination.total, 2);

  const fetched = await client.get(
    `/api/notifications/${customerNotification.id}`,
  );
  assert.equal(fetched.status, 200);
  assert.equal(fetched.body.notification.id, customerNotification.id);

  const marked = await client.patch(
    `/api/notifications/${customerNotification.id}/read`,
  );
  assert.equal(marked.status, 200);
  assert.equal(marked.body.notification.read, true);

  const afterMark = await client.get("/api/notifications?filter=unread");
  assert.equal(afterMark.body.pagination.total, 1);
  assert.equal(afterMark.body.unreadCount, 1);

  const markAll = await client.patch("/api/notifications/read-all");
  assert.equal(markAll.status, 200);
  assert.equal(markAll.body.modifiedCount, 1);

  const afterMarkAll = await client.get("/api/notifications?filter=unread");
  assert.equal(afterMarkAll.body.pagination.total, 0);
  assert.equal(afterMarkAll.body.unreadCount, 0);

  // Ownership isolation.
  assert.equal((await stranger.get("/api/notifications")).body.notifications.length, 0);
  assert.equal(
    (await stranger.get(`/api/notifications/${interactionNotification.id}`))
      .status,
    404,
  );
  assert.equal(
    (
      await stranger.patch(
        `/api/notifications/${interactionNotification.id}/read`,
      )
    ).status,
    404,
  );
  assert.equal(
    (await stranger.delete(`/api/notifications/${interactionNotification.id}`))
      .status,
    404,
  );

  const deleted = await client.delete(
    `/api/notifications/${interactionNotification.id}`,
  );
  assert.equal(deleted.status, 200);

  const remaining = await client.get("/api/notifications?limit=100");
  assert.equal(remaining.body.notifications.length, 1);

  const cleared = await client.delete("/api/notifications");
  assert.equal(cleared.status, 200);
  assert.equal(cleared.body.deletedCount, 1);

  const empty = await client.get("/api/notifications");
  assert.equal(empty.body.notifications.length, 0);
  assert.equal(
    (await client.get("/api/notifications/not-an-id")).status,
    400,
  );
  assert.equal(
    (await client.get("/api/notifications?limit=500")).status,
    400,
  );
});

test("clear all data removes only the user's records and resets settings", async () => {
  const { client } = await createAuthedClient("clear-data");
  const { client: otherClient, user: otherUser } =
    await createAuthedClient("clear-data-other");

  await client.patch("/api/settings", {
    ownerName: "Clear Owner",
    businessName: "Clear Business",
    notifyOnCustomer: true,
    notifyOnInteraction: true,
  });

  const customer = await createCustomer(client, { name: "Clear Me" });
  await createInteraction(client, customer.id);

  const otherCustomer = await createCustomer(otherClient, {
    name: "Keep Me",
  });
  await createInteraction(otherClient, otherCustomer.id);

  const unauthenticated = await createClient(ctx.baseUrl).delete(
    "/api/settings/data",
  );
  assert.equal(unauthenticated.status, 401);

  const cleared = await client.delete("/api/settings/data");
  assert.equal(cleared.status, 200);
  assert.deepEqual(cleared.body.deletedCounts, {
    customers: 1,
    interactions: 1,
    notifications: 2,
  });
  assert.deepEqual(cleared.body.settings, {
    ownerName: "",
    businessName: "",
    email: "",
    phone: "",
    notifyOnCustomer: true,
    notifyOnInteraction: true,
  });

  const customers = await client.get("/api/customers");
  const interactions = await client.get("/api/interactions");
  const notifications = await client.get("/api/notifications");
  assert.equal(customers.body.customers.length, 0);
  assert.equal(interactions.body.interactions.length, 0);
  assert.equal(notifications.body.notifications.length, 0);

  const otherCustomers = await otherClient.get("/api/customers");
  const otherInteractions = await otherClient.get("/api/interactions");
  const otherNotifications = await otherClient.get("/api/notifications");
  const otherSettings = await otherClient.get("/api/settings");
  assert.equal(otherCustomers.body.customers.length, 1);
  assert.equal(otherInteractions.body.interactions.length, 1);
  assert.equal(otherNotifications.body.notifications.length, 2);
  assert.equal(otherSettings.body.settings.ownerName, otherUser.fullName);
});
