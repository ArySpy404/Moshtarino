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

test("customers require authentication", async () => {
  const client = createClient(ctx.baseUrl);
  const response = await client.get("/api/customers");
  assert.equal(response.status, 401);
});

test("create customer validates input, normalizes fields, and rejects duplicate phone per user", async () => {
  const client = await createAuthedClient("customer-create");
  const otherClient = await createAuthedClient("customer-create-other");

  const invalid = await client.post("/api/customers", {
    name: "A",
    phone: "abc",
    email: "wrong",
    status: "unknown",
  });
  assert.equal(invalid.status, 400);
  assert.equal(invalid.body.message, "Validation failed");

  const phone = uniquePhone();
  const persistedPersianPhone = phone.replace(/\d/g, (digit) =>
    "۰۱۲۳۴۵۶۷۸۹"[Number(digit)],
  );

  const created = await client.post("/api/customers", {
    name: "  Ali Rezaei  ",
    phone: persistedPersianPhone,
    email: "  Ali@Example.COM  ",
    status: "active",
  });

  assert.equal(created.status, 201);
  assert.equal(created.body.status, "success");
  assert.equal(created.body.customer.name, "Ali Rezaei");
  assert.equal(created.body.customer.phone, phone);
  assert.equal(created.body.customer.email, "ali@example.com");
  assert.equal(created.body.customer.status, "active");
  assert.ok(created.body.customer.id);
  assert.ok(created.body.customer.createdAt);

  const duplicate = await client.post("/api/customers", {
    name: "Duplicate Person",
    phone: `${phone.slice(0, 4)} ${phone.slice(4, 7)} ${phone.slice(7)}`,
  });
  assert.equal(duplicate.status, 409);
  assert.equal(duplicate.body.status, "fail");

  const otherUserSamePhone = await otherClient.post("/api/customers", {
    name: "Other User Customer",
    phone,
  });
  assert.equal(otherUserSamePhone.status, 201);
});

test("customer listing supports pagination, search, filters, and sorting", async () => {
  const client = await createAuthedClient("customer-list");
  const created = [];

  for (let index = 0; index < 12; index += 1) {
    const response = await client.post("/api/customers", {
      name: `List Customer ${String(index).padStart(2, "0")}`,
      phone: uniquePhone(),
      email: `list${index}@example.com`,
      status: index % 2 === 0 ? "active" : "inactive",
    });
    assert.equal(response.status, 201);
    created.push(response.body.customer);
  }

  const pageOne = await client.get(
    "/api/customers?page=1&limit=5&sortBy=name&sortDir=asc",
  );
  assert.equal(pageOne.status, 200);
  assert.equal(pageOne.body.customers.length, 5);
  assert.equal(pageOne.body.pagination.total, 12);
  assert.equal(pageOne.body.pagination.totalPages, 3);
  assert.equal(pageOne.body.pagination.hasNextPage, true);
  assert.equal(pageOne.body.customers[0].name, "List Customer 00");

  const pageThree = await client.get("/api/customers?page=3&limit=5");
  assert.equal(pageThree.body.customers.length, 2);
  assert.equal(pageThree.body.pagination.hasPreviousPage, true);
  assert.equal(pageThree.body.pagination.hasNextPage, false);

  const search = await client.get("/api/customers?search=list1");
  assert.equal(search.status, 200);
  assert.equal(search.body.pagination.total, 3);

  const activeOnly = await client.get("/api/customers?status=active&limit=100");
  assert.equal(activeOnly.body.pagination.total, 6);
  assert.ok(activeOnly.body.customers.every((item) => item.status === "active"));

  const newOnly = await client.get("/api/customers?group=new&limit=100");
  assert.equal(newOnly.body.pagination.total, 12);

  const invalidQuery = await client.get("/api/customers?limit=1000&page=0");
  assert.equal(invalidQuery.status, 400);
});

test("customer get and update enforce ownership and duplicate phone rules", async () => {
  const owner = await createAuthedClient("customer-owner");
  const stranger = await createAuthedClient("customer-stranger");

  const first = await owner.post("/api/customers", {
    name: "Original Name",
    phone: uniquePhone(),
  });
  const second = await owner.post("/api/customers", {
    name: "Second Name",
    phone: uniquePhone(),
  });
  const firstId = first.body.customer.id;

  const fetched = await owner.get(`/api/customers/${firstId}`);
  assert.equal(fetched.status, 200);
  assert.equal(fetched.body.customer.name, "Original Name");

  const updated = await owner.patch(`/api/customers/${firstId}`, {
    name: "Updated Name",
    status: "inactive",
    email: "updated@example.com",
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.customer.name, "Updated Name");
  assert.equal(updated.body.customer.status, "inactive");
  assert.equal(updated.body.customer.email, "updated@example.com");

  const duplicateUpdate = await owner.patch(`/api/customers/${firstId}`, {
    phone: second.body.customer.phone,
  });
  assert.equal(duplicateUpdate.status, 409);

  const emptyUpdate = await owner.patch(`/api/customers/${firstId}`, {});
  assert.equal(emptyUpdate.status, 400);

  assert.equal((await stranger.get(`/api/customers/${firstId}`)).status, 404);
  assert.equal(
    (await stranger.patch(`/api/customers/${firstId}`, { name: "Hacked" }))
      .status,
    404,
  );
  assert.equal(
    (await stranger.delete(`/api/customers/${firstId}`)).status,
    404,
  );

  const strangerList = await stranger.get("/api/customers?limit=100");
  assert.equal(strangerList.body.customers.length, 0);

  const invalidId = await owner.get("/api/customers/not-an-id");
  assert.equal(invalidId.status, 400);
  assert.equal(invalidId.body.message, "Validation failed");

  const missingId = await owner.get("/api/customers/507f1f77bcf86cd799439011");
  assert.equal(missingId.status, 404);
});

test("deleting a customer cascades interactions and related notifications", async () => {
  const client = await createAuthedClient("customer-delete");

  const customerResponse = await client.post("/api/customers", {
    name: "Delete Me",
    phone: uniquePhone(),
  });
  const customerId = customerResponse.body.customer.id;

  const interactionResponse = await client.post("/api/interactions", {
    customerId,
    type: "call",
    note: "Follow up call",
    date: new Date().toISOString(),
  });
  assert.equal(interactionResponse.status, 201);
  const interactionId = interactionResponse.body.interaction.id;

  const notificationsBefore = await client.get(
    "/api/notifications?limit=100",
  );
  assert.ok(
    notificationsBefore.body.notifications.some(
      (item) => item.customerId === customerId,
    ),
  );

  const deleted = await client.delete(`/api/customers/${customerId}`);
  assert.equal(deleted.status, 200);

  assert.equal((await client.get(`/api/customers/${customerId}`)).status, 404);
  assert.equal(
    (await client.get(`/api/interactions/${interactionId}`)).status,
    404,
  );

  const notificationsAfter = await client.get("/api/notifications?limit=100");
  assert.ok(
    notificationsAfter.body.notifications.every(
      (item) => item.customerId !== customerId,
    ),
  );
});
