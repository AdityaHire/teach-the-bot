const assert = require("node:assert/strict");
const http = require("node:http");
const { once } = require("node:events");
const { test } = require("node:test");

test("security headers and CORS use the configured origin allowlist", async (t) => {
  const originalClientOrigins = process.env.CLIENT_ORIGINS;
  process.env.CLIENT_ORIGINS =
    "http://localhost:5173, https://frontend.example";

  const app = require("../app");
  const server = http.createServer(app);
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
    if (originalClientOrigins === undefined) {
      delete process.env.CLIENT_ORIGINS;
    } else {
      process.env.CLIENT_ORIGINS = originalClientOrigins;
    }
  });

  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const allowed = await fetch(`${baseUrl}/health`, {
    headers: { Origin: "http://localhost:5173" },
  });
  assert.equal(
    allowed.headers.get("access-control-allow-origin"),
    "http://localhost:5173"
  );
  assert.equal(allowed.headers.get("access-control-allow-credentials"), "true");
  assert.equal(
    allowed.headers.get("access-control-expose-headers"),
    "Retry-After"
  );
  assert.equal(allowed.headers.get("x-content-type-options"), "nosniff");
  assert.equal(allowed.headers.get("x-frame-options"), "SAMEORIGIN");
  assert.match(allowed.headers.get("strict-transport-security"), /max-age=/);

  const preflight = await fetch(`${baseUrl}/api/auth/login`, {
    method: "OPTIONS",
    headers: {
      Origin: "https://frontend.example",
      "Access-Control-Request-Method": "POST",
      "Access-Control-Request-Headers": "content-type",
    },
  });
  assert.equal(preflight.status, 204);
  assert.equal(
    preflight.headers.get("access-control-allow-origin"),
    "https://frontend.example"
  );

  const unlisted = await fetch(`${baseUrl}/health`, {
    headers: { Origin: "http://localhost:3000" },
  });
  assert.equal(unlisted.headers.get("access-control-allow-origin"), null);
});
