const assert = require("node:assert/strict");
const http = require("node:http");
const { once } = require("node:events");
const { test } = require("node:test");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Session = require("../models/Session");

test("auth limiter shares failed attempts across login and signup only", async (t) => {
  const originalAuthRateLimit = process.env.AUTH_RATE_LIMIT;
  process.env.AUTH_RATE_LIMIT = "5";
  const originalFindOne = User.findOne;
  User.findOne = () => ({
    select: async () => null,
  });

  const app = require("../app");
  const server = http.createServer(app);
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
    User.findOne = originalFindOne;
    if (originalAuthRateLimit === undefined) {
      delete process.env.AUTH_RATE_LIMIT;
    } else {
      process.env.AUTH_RATE_LIMIT = originalAuthRateLimit;
    }
  });

  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  for (let attempt = 1; attempt <= 5; attempt++) {
    const unrelated = await fetch(`${baseUrl}/api/auth/logout`);
    assert.equal(unrelated.status, 404);
  }

  const login = () =>
    fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "missing@example.com",
        password: "wrong-password",
      }),
    });

  const signup = () =>
    fetch(`${baseUrl}/api/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "invalid", password: "short" }),
    });

  for (let attempt = 1; attempt <= 3; attempt++) {
    assert.equal((await login()).status, 401);
  }
  for (let attempt = 1; attempt <= 2; attempt++) {
    assert.equal((await signup()).status, 400);
  }

  const blocked = await login();
  assert.equal(blocked.status, 429);
  assert.equal(blocked.headers.get("retry-after") !== null, true);
  assert.deepEqual(await blocked.json(), {
    error: "too many attempts, try later",
  });
});

test("chat limiter is keyed by authenticated user", async (t) => {
  const originalJwtSecret = process.env.JWT_SECRET;
  const originalFindOne = Session.findOne;
  const jwtSecret = "rate-limiter-test-secret";
  Session.findOne = async () => null;
  process.env.JWT_SECRET = jwtSecret;
  const ownerToken = jwt.sign({ id: "owner-user" }, jwtSecret);
  const secondUserToken = jwt.sign({ id: "second-user" }, jwtSecret);

  const app = require("../app");
  const server = http.createServer(app);
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
    if (originalJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalJwtSecret;
    }
    Session.findOne = originalFindOne;
  });

  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const requestChat = (token) =>
    fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `token=${token}`,
      },
      body: JSON.stringify({
        sessionId: "507f1f77bcf86cd799439011",
        message: "Hello",
      }),
    });

  for (let attempt = 1; attempt <= 10; attempt++) {
    const response = await requestChat(ownerToken);
    assert.equal(response.status, 404);
  }

  const blocked = await requestChat(ownerToken);
  assert.equal(blocked.status, 429);
  assert.equal(blocked.headers.get("retry-after") !== null, true);
  assert.deepEqual(await blocked.json(), {
    error: "chat limit reached, wait a minute",
  });

  const secondUser = await requestChat(secondUserToken);
  assert.equal(secondUser.status, 404);
});
