const bcrypt = require("bcrypt");
const request = require("supertest");
const User = require("../models/User");

process.env.JWT_SECRET = "test-jwt-secret";
process.env.NODE_ENV = "test";
process.env.AUTH_RATE_LIMIT = "100";

jest.mock("../routes/chat.routes", () => {
  const express = require("express");
  return express.Router();
});
jest.mock("../routes/session.routes", () => {
  const express = require("express");
  return express.Router();
});

const app = require("../app");

describe("authentication routes", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("blocks sessions without login", async () => {
    const response = await request(app).get("/api/sessions");
    expect(response.statusCode).toBe(401);
  });

  it("rejects an unknown user", async () => {
    jest.spyOn(User, "findOne").mockReturnValue({
      select: async () => null,
    });

    const response = await request(app).post("/api/auth/login").send({
      email: "unknown@example.com",
      password: "Test@1234",
    });

    expect(response.statusCode).toBe(401);
    expect(response.headers["set-cookie"]).toBeUndefined();
  });

  it("logs in and sets an httpOnly JWT cookie", async () => {
    const passwordHash = await bcrypt.hash("Test@1234", 4);
    jest.spyOn(User, "findOne").mockImplementation(({ email }) => ({
      select: async () =>
        email === "demo@example.com"
          ? { _id: "user-1", email: "demo@example.com", passwordHash }
          : null,
    }));

    const response = await request(app).post("/api/auth/login").send({
      email: "demo@example.com",
      password: "Test@1234",
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers["set-cookie"]).toBeDefined();
    expect(response.headers["set-cookie"][0]).toMatch(/HttpOnly/i);
  });
});
