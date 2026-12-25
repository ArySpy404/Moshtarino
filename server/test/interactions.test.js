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
    name: "Interaction Customer",
    phone: uniquePhone(),
    ...overrides,
  });
  assert.equal(response.status, 201);
  return response.body.customer;
}

test("interactions require authentication", async () => {
  const client = createClient(ctx.baseUrl);
  assert.equal((await client.get("/api/interactions")).status, 401);
  assert.equal((await client.post("/api/interactions", {})).status, 401);
});

test("interaction creation validates input and customer ownership", async () => {
  const owner = await createAuthedClient("interaction-owner");
  const stranger = await createAuthedClient("interaction-stranger");
  const customer = await createCustomer(owner, { name: "Valid Customer" });
  const strangerCustomer = await createCustomer(stranger, {
    name: "Stranger Customer",
  });

  const invalidType = await owner.post("/api/interactions", {
    customerId: customer.id,
    type: "fax",
    date: new Date().toISOString(),
  });
  assert.equal(invalidType.status, 400);

  const invalidDate = await owner.post("/api/interactions", {
    customerId: customer.id,
    type: "call",
    date: "not-a-date",
  });
  assert.equal(invalidDate.status, 400);

  const longNote = await owner.post("/api/interactions", {
    customerId: customer.id,
    type: "call",
    note: "x".repeat(601),
    date: new Date().toISOString(),
  });
  assert.equal(longNote.status, 400);

  const invalidCustomerId = await owner.post("/api/interactions", {
    customerId: "123",
    type: "call",
    date: new Date().toISOString(),
  });
  assert.equal(invalidCustomerId.status, 400);

  const missingCustomer = await owner.post("/api/interactions", {
    customerId: "507f1f77bcf86cd799439011",
    type: "call",
    date: new Date().toISOString(),
  });
  assert.equal(missingCustomer.status, 404);

  const foreignCustomer = await owner.post("/api/interactions", {
    customerId: strangerCustomer.id,
    type: "call",
    date: new Date().toISOString(),
  });
  assert.equal(foreignCustomer.status, 404);
});

test("interaction CRUD, filters, search, and pagination work", async () => {
  const client = await createAuthedClient("interaction-crud");
  const firstCustomer = await createCustomer(client, { name: "Sara Ahmadi" });
  const secondCustomer = await createCustomer(client, { name: "Reza Karimi" });

  const created = [];
  const types = ["call", "meeting", "message", "email"];

  for (let index = 0; index < 12; index += 1) {
    const response = await client.post("/api/interactions", {
      customerId: index % 2 === 0 ? firstCustomer.id : secondCustomer.id,
      type: types[index % types.length],
      note: `Interaction note ${index}`,
      date: new Date(Date.UTC(2026, 0, index + 1, 12)).toISOString(),
    });
    assert.equal(response.status, 201);
    assert.equal(typeof response.body.interaction.customerId, "string");
    assert.ok(!Number.isNaN(new Date(response.body.interaction.date).getTime()));
    created.push(response.body.interaction);
  }

  const list = await client.get("/api/interactions?limit=5&page=1");
  assert.equal(list.status, 200);
  assert.equal(list.body.interactions.length, 5);
  assert.equal(list.body.pagination.total, 12);
  assert.equal(list.body.pagination.totalPages, 3);
  // Default ordering is newest date first.
  assert.equal(list.body.interactions[0].note, "Interaction note 11");

  const asc = await client.get(
    "/api/interactions?limit=5&sortDir=asc",
  );
  assert.equal(asc.body.interactions[0].note, "Interaction note 0");

  const byType = await client.get(
    "/api/interactions?type=meeting&limit=100",
  );
  assert.equal(byType.body.pagination.total, 3);
  assert.ok(
    byType.body.interactions.every((item) => item.type === "meeting"),
  );

  const byCustomer = await client.get(
    `/api/interactions?customerId=${firstCustomer.id}&limit=100`,
  );
  assert.equal(byCustomer.body.pagination.total, 6);

  const byNoteSearch = await client.get(
    "/api/interactions?search=note%207&limit=100",
  );
  assert.equal(byNoteSearch.body.pagination.total, 1);
  assert.equal(byNoteSearch.body.interactions[0].note, "Interaction note 7");

  const byCustomerName = await client.get(
    "/api/interactions?search=Sara&limit=100",
  );
  assert.equal(byCustomerName.body.pagination.total, 6);

  const invalidQuery = await client.get(
    "/api/interactions?customerId=bad&type=bad&limit=999",
  );
  assert.equal(invalidQuery.status, 400);

  const target = created[0];
  const fetched = await client.get(`/api/interactions/${target.id}`);
  assert.equal(fetched.status, 200);
  assert.equal(fetched.body.interaction.id, target.id);

  const updated = await client.patch(`/api/interactions/${target.id}`, {
    type: "meeting",
    note: "Updated note",
    customerId: secondCustomer.id,
    date: "2026-02-01T10:00:00.000Z",
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.interaction.type, "meeting");
  assert.equal(updated.body.interaction.note, "Updated note");
  assert.equal(updated.body.interaction.customerId, secondCustomer.id);

  const emptyUpdate = await client.patch(`/api/interactions/${target.id}`, {});
  assert.equal(emptyUpdate.status, 400);

  const deleted = await client.delete(`/api/interactions/${target.id}`);
  assert.equal(deleted.status, 200);
  assert.equal(
    (await client.get(`/api/interactions/${target.id}`)).status,
    404,
  );
});

test("interaction isolation prevents cross-user access and reassignment", async () => {
  const owner = await createAuthedClient("interaction-isolate-owner");
  const stranger = await createAuthedClient("interaction-isolate-stranger");

  const ownerCustomer = await createCustomer(owner, { name: "Owner Customer" });
  const strangerCustomer = await createCustomer(stranger, {
    name: "Stranger Customer",
  });

  const interactionResponse = await owner.post("/api/interactions", {
    customerId: ownerCustomer.id,
    type: "call",
    note: "Private note",
    date: new Date().toISOString(),
  });
  assert.equal(interactionResponse.status, 201);
  const interactionId = interactionResponse.body.interaction.id;

  assert.equal(
    (await stranger.get(`/api/interactions/${interactionId}`)).status,
    404,
  );
  assert.equal(
    (
      await stranger.patch(`/api/interactions/${interactionId}`, {
        note: "Hacked",
      })
    ).status,
    404,
  );
  assert.equal(
    (await stranger.delete(`/api/interactions/${interactionId}`)).status,
    404,
  );

  const reassign = await owner.patch(`/api/interactions/${interactionId}`, {
    customerId: strangerCustomer.id,
  });
  assert.equal(reassign.status, 404);

  const strangerList = await stranger.get("/api/interactions?limit=100");
  assert.equal(strangerList.body.interactions.length, 0);

  const invalidId = await owner.get("/api/interactions/invalid-id");
  assert.equal(invalidId.status, 400);
});
