const assert = require("node:assert/strict");
const http = require("node:http");
const { once } = require("node:events");
const { test } = require("node:test");
const jwt = require("jsonwebtoken");
const Usage = require("../models/Usage");

test("usage is scoped to the authenticated user and budget must be finite and positive", async (t) => {
  const ownerId = "507f1f77bcf86cd799439013";
  const jwtSecret = "usage-routes-test-secret";
  const originalJwtSecret = process.env.JWT_SECRET;
  const originalDailyBudget = process.env.DAILY_TOKEN_BUDGET;
  const originalAggregate = Usage.aggregate;
  let pipeline;

  process.env.JWT_SECRET = jwtSecret;
  process.env.DAILY_TOKEN_BUDGET = "500";
  Usage.aggregate = async (stages) => {
    pipeline = stages;
    return [{ _id: null, used: 125 }];
  };

  const app = require("../app");
  const server = http.createServer(app);
  server.listen(0, "127.0.0.1");
  await once(server, "listening");

  t.after(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
    Usage.aggregate = originalAggregate;
    if (originalJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalJwtSecret;
    }
    if (originalDailyBudget === undefined) {
      delete process.env.DAILY_TOKEN_BUDGET;
    } else {
      process.env.DAILY_TOKEN_BUDGET = originalDailyBudget;
    }
  });

  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const token = jwt.sign({ id: ownerId }, jwtSecret);
  const requestUsage = () =>
    fetch(`${baseUrl}/api/usage`, {
      headers: { Cookie: `token=${token}` },
    });

  const response = await requestUsage();
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { used: 125, budget: 500 });
  assert.equal(pipeline[0].$match.user.toString(), ownerId);
  assert.ok(pipeline[0].$match.createdAt.$gte instanceof Date);
  assert.equal(
    pipeline[0].$match.createdAt.$gte.getUTCHours(),
    0,
  );

  process.env.DAILY_TOKEN_BUDGET = "Infinity";
  const invalidBudgetResponse = await requestUsage();
  assert.equal(invalidBudgetResponse.status, 200);
  assert.deepEqual(await invalidBudgetResponse.json(), {
    used: 125,
    budget: 20000,
  });

  const unauthorizedResponse = await fetch(`${baseUrl}/api/usage`);
  assert.equal(unauthorizedResponse.status, 401);
});
