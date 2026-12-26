const assert = require("node:assert/strict");
const http = require("node:http");
const { once } = require("node:events");
const { test } = require("node:test");
const jwt = require("jsonwebtoken");
const Session = require("../models/Session");
const { clearStats } = require("../services/statsCache");

test("stats are scoped, logged without query strings, and errors use JSON", async (t) => {
  const ownerId = "507f1f77bcf86cd799439013";
  const jwtSecret = "stats-routes-test-secret";
  const originalJwtSecret = process.env.JWT_SECRET;
  const originalAggregate = Session.aggregate;
  const originalConsoleLog = console.log;
  const originalConsoleError = console.error;
  const logs = [];
  let pipeline;
  let aggregateError;

  process.env.JWT_SECRET = jwtSecret;
  Session.aggregate = async (stages) => {
    pipeline = stages;
    if (aggregateError) throw aggregateError;
    return [{ _id: "middleware", average: 8, sessions: 2 }];
  };
  console.log = (...args) => logs.push(args);
  console.error = () => {};

  const app = require("../app");
  const server = http.createServer(app);
  server.listen(0, "127.0.0.1");
  await once(server, "listening");

  t.after(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
    Session.aggregate = originalAggregate;
    console.log = originalConsoleLog;
    console.error = originalConsoleError;
    if (originalJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalJwtSecret;
    }
  });

  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const token = jwt.sign({ id: ownerId }, jwtSecret);
  const statsResponse = await fetch(`${baseUrl}/api/stats?token=private`, {
    headers: { Cookie: `token=${token}` },
  });

  assert.equal(statsResponse.status, 200);
  assert.deepEqual(await statsResponse.json(), [
    { _id: "middleware", average: 8, sessions: 2 },
  ]);
  assert.equal(pipeline[0].$match.user.toString(), ownerId);
  assert.deepEqual(pipeline[0].$match["result.score"], { $type: "number" });
  assert.equal(logs.at(-1)[1], "/api/stats");
  clearStats(ownerId);

  const unauthorizedResponse = await fetch(`${baseUrl}/api/stats`);
  assert.equal(unauthorizedResponse.status, 401);
  assert.deepEqual(await unauthorizedResponse.json(), {
    error: "not logged in",
  });

  aggregateError = Object.assign(new Error("internal details"), {
    status: 200,
  });
  const failureResponse = await fetch(`${baseUrl}/api/stats`, {
    headers: { Cookie: `token=${token}` },
  });
  assert.equal(failureResponse.status, 500);
  assert.deepEqual(await failureResponse.json(), {
    error: "Something went wrong",
  });

  const malformedJsonResponse = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{bad",
  });
  assert.equal(malformedJsonResponse.status, 400);
  assert.match((await malformedJsonResponse.json()).error, /JSON/);
});
