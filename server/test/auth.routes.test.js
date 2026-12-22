const assert = require("node:assert/strict");
const http = require("node:http");
const { once } = require("node:events");
const { test } = require("node:test");
const bcrypt = require("bcrypt");
const User = require("../models/User");
process.env.AUTH_RATE_LIMIT = "100";

test("signup validates input and stores only bcrypt hashes", async (t) => {
  const originalCreate = User.create;
  const users = new Map();

  User.create = async ({ email, passwordHash }) => {
    if (users.has(email)) {
      const error = new Error("duplicate");
      error.code = 11000;
      throw error;
    }

    const user = { _id: `id-${users.size + 1}`, email, passwordHash };
    users.set(email, user);
    return user;
  };

  const app = require("../app");
  const server = http.createServer(app);
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
    User.create = originalCreate;
  });

  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const request = (body) =>
    fetch(`${baseUrl}/api/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });

  assert.equal((await request()).status, 400);
  assert.equal(
    (await request({ email: "abc", password: "password" })).status,
    400
  );
  assert.equal(
    (
      await request({
        email: "abc@example.com",
        password: "short",
      })
    ).status,
    400
  );
  const invalid = await request({ email: "nope", password: "123" });
  assert.equal(invalid.status, 400);
  assert.deepEqual(await invalid.json(), {
    error: "Validation failed",
    details: [
      { field: "email", message: "Enter a valid email" },
      {
        field: "password",
        message: "Password must be at least 8 characters",
      },
    ],
  });
  assert.equal(
    (
      await request({
        email: "abc@example.com",
        password: "x".repeat(73),
      })
    ).status,
    400
  );
  const oversizedUtf8Password = await request({
    email: "abc@example.com",
    password: "€".repeat(25),
  });
  assert.equal(oversizedUtf8Password.status, 400);
  assert.deepEqual((await oversizedUtf8Password.json()).details[0], {
    field: "password",
    message: "Password is too long",
  });
  assert.equal(
    (
      await request({
        email: { $gt: "" },
        password: "valid-password",
      })
    ).status,
    400
  );

  const first = await request({
    email: "  Demo@Example.com ",
    password: "shared-password",
  });
  assert.equal(first.status, 201);
  const firstBody = await first.json();
  assert.deepEqual(Object.keys(firstBody.user), ["id", "email"]);
  assert.equal(firstBody.user.email, "demo@example.com");

  const second = await request({
    email: "other@example.com",
    password: "shared-password",
  });
  assert.equal(second.status, 201);
  const secondBody = await second.json();

  const firstHash = users.get("demo@example.com").passwordHash;
  const secondHash = users.get("other@example.com").passwordHash;
  assert.notEqual(firstHash, secondHash);
  assert.equal(await bcrypt.compare("shared-password", firstHash), true);
  assert.equal(firstBody.user.passwordHash, undefined);
  assert.equal(secondBody.user.passwordHash, undefined);

  assert.equal(
    (
      await request({
        email: "DEMO@EXAMPLE.COM",
        password: "another-password",
      })
    ).status,
    409
  );
});

test("login and logout use a secure httpOnly JWT cookie", async (t) => {
  const originalFindOne = User.findOne;
  const originalFindById = User.findById;
  const passwordHash = await bcrypt.hash("shared-password", 4);
  const user = {
    _id: "user-1",
    email: "demo@example.com",
    passwordHash,
  };

  process.env.JWT_SECRET = "test-jwt-secret";
  process.env.NODE_ENV = "test";

  User.findOne = ({ email }) => ({
    select: async () => (email === user.email ? user : null),
  });
  User.findById = (id) => ({
    select: async () => (id === user._id ? user : null),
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
    User.findById = originalFindById;
  });

  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const login = (body) =>
    fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

  const invalidLogin = await login({ email: "nope", password: "" });
  assert.equal(invalidLogin.status, 400);
  assert.deepEqual((await invalidLogin.json()).details, [
    { field: "email", message: "Enter a valid email" },
    { field: "password", message: "Password is required" },
  ]);

  const wrongPassword = await login({
    email: "demo@example.com",
    password: "wrong-password",
  });
  assert.equal(wrongPassword.status, 401);
  assert.equal(await wrongPassword.headers.get("set-cookie"), null);
  assert.deepEqual(await wrongPassword.json(), {
    error: "Invalid email or password",
  });

  const unknownEmail = await login({
    email: "missing@example.com",
    password: "shared-password",
  });
  assert.equal(unknownEmail.status, 401);
  assert.equal(await unknownEmail.headers.get("set-cookie"), null);

  const successful = await login({
    email: "  DEMO@EXAMPLE.COM ",
    password: "shared-password",
  });
  assert.equal(successful.status, 200);
  assert.deepEqual(await successful.json(), {
    id: "user-1",
    email: "demo@example.com",
  });

  const setCookie = successful.headers.get("set-cookie");
  assert.match(setCookie, /^token=/);
  assert.match(setCookie, /HttpOnly/i);
  assert.match(setCookie, /SameSite=Lax/i);
  assert.match(setCookie, /Max-Age=604800/i);

  const cookie = setCookie.split(";")[0];
  const me = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { Cookie: cookie },
  });
  assert.equal(me.status, 200);
  assert.deepEqual(await me.json(), {
    user: { id: "user-1", email: "demo@example.com" },
  });

  const logout = await fetch(`${baseUrl}/api/auth/logout`, {
    method: "POST",
  });
  assert.equal(logout.status, 200);
  assert.deepEqual(await logout.json(), { message: "Logged out" });
  assert.match(logout.headers.get("set-cookie"), /^token=/);
  assert.match(logout.headers.get("set-cookie"), /Expires=Thu, 01 Jan 1970/i);
  assert.doesNotMatch(logout.headers.get("set-cookie"), /Max-Age/i);
});
