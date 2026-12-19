const request = require("supertest");
const User = require("../models/User");

process.env.JWT_SECRET = "test-jwt-secret";
process.env.NODE_ENV = "test";
process.env.AUTH_RATE_LIMIT = "5";
process.env.CHAT_RATE_LIMIT = "10";

jest.mock("../routes/chat.routes", () => {
  const express = require("express");
  return express.Router();
});
jest.mock("../routes/session.routes", () => {
  const express = require("express");
  return express.Router();
});

const app = require("../app");

describe("rate limits and protected chat", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("rate limits login after repeated failed attempts", async () => {
    jest.spyOn(User, "findOne").mockImplementation(() => ({
      select: async () => null,
    }));

    let last;
    for (let attempt = 0; attempt < 6; attempt++) {
      last = await request(app).post("/api/auth/login").send({
        email: "x@test.com",
        password: "wrong",
      });
    }

    expect(last.statusCode).toBe(429);
  });

  it("requires login for chat", async () => {
    const response = await request(app).post("/api/chat").send({
      message: "hi",
    });
    expect(response.statusCode).toBe(401);
  });
});
