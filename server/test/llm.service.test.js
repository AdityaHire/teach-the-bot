const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  askModel,
  fetchJson,
  parseRetryAfter,
} = require("../services/llm.service");

function restoreEnvironment(t, names) {
  const previous = new Map(names.map((name) => [name, process.env[name]]));
  t.after(() => {
    for (const [name, value] of previous) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  });
}

function stubFetch(t, implementation) {
  const previous = globalThis.fetch;
  globalThis.fetch = implementation;
  t.after(() => {
    globalThis.fetch = previous;
  });
}

test("Groq success returns its reply and provider-reported token count", async (t) => {
  restoreEnvironment(t, ["GROQ_API_KEY"]);
  process.env.GROQ_API_KEY = "test-groq-key";

  let request;
  stubFetch(t, async (url, options) => {
    request = { url, options };
    return new Response(
      JSON.stringify({
        choices: [{ message: { content: "A closure remembers scope." } }],
        usage: { total_tokens: 37 },
      }),
      { status: 200 }
    );
  });

  const result = await askModel([
    { role: "system", content: "Be helpful." },
    { role: "user", content: "Explain closures." },
  ]);

  assert.deepEqual(result, {
    reply: "A closure remembers scope.",
    tokens: 37,
  });
  assert.equal(request.url, "https://api.groq.com/openai/v1/chat/completions");
  assert.equal(request.options.headers.Authorization, "Bearer test-groq-key");
  assert.equal(request.options.signal instanceof AbortSignal, true);
});

test("429 retries use parsed Retry-After and then return the successful result", async (t) => {
  restoreEnvironment(t, ["GROQ_API_KEY"]);
  process.env.GROQ_API_KEY = "test-groq-key";

  let calls = 0;
  stubFetch(t, async () => {
    calls++;
    if (calls === 1) {
      return new Response("rate limited", {
        status: 429,
        headers: { "Retry-After": "0" },
      });
    }
    return new Response(
      JSON.stringify({
        choices: [{ message: { content: "Recovered." } }],
        usage: { total_tokens: 9 },
      }),
      { status: 200 }
    );
  });

  const result = await askModel([{ role: "user", content: "Hi" }]);

  assert.deepEqual(result, { reply: "Recovered.", tokens: 9 });
  assert.equal(calls, 2);
});

test("primary 401 fails over to Gemini with normalized messages and usage", async (t) => {
  restoreEnvironment(t, ["GROQ_API_KEY", "GEMINI_API_KEY", "GEMINI_MODEL"]);
  process.env.GROQ_API_KEY = "test-groq-key";
  process.env.GEMINI_API_KEY = "test-gemini-key";
  process.env.GEMINI_MODEL = "gemini-test";

  const requests = [];
  stubFetch(t, async (url, options) => {
    requests.push({ url, options });
    if (requests.length === 1) {
      return new Response("unauthorized", { status: 401 });
    }
    return new Response(
      JSON.stringify({
        candidates: [{ content: { parts: [{ text: "Backup reply." }] } }],
        usageMetadata: { totalTokenCount: 24 },
      }),
      { status: 200 }
    );
  });

  const originalError = console.error;
  const logs = [];
  console.error = (...args) => logs.push(args);
  t.after(() => {
    console.error = originalError;
  });

  const result = await askModel([
    { role: "system", content: "System instructions." },
    { role: "user", content: "First user turn." },
    { role: "assistant", content: "Bot turn." },
    { role: "user", content: "Second user turn." },
    { role: "user", content: "Additional context." },
  ]);

  assert.deepEqual(result, { reply: "Backup reply.", tokens: 24 });
  assert.equal(requests.length, 2);
  assert.equal(
    requests[1].url,
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-test:generateContent"
  );
  assert.equal(
    requests[1].options.headers["x-goog-api-key"],
    "test-gemini-key"
  );
  assert.deepEqual(JSON.parse(requests[1].options.body), {
    systemInstruction: {
      parts: [{ text: "System instructions." }],
    },
    contents: [
      { role: "user", parts: [{ text: "First user turn." }] },
      { role: "model", parts: [{ text: "Bot turn." }] },
      {
        role: "user",
        parts: [{ text: "Second user turn.\n\nAdditional context." }],
      },
    ],
  });

  assert.equal(logs.length, 1);
  const diagnostic = JSON.parse(logs[0][1]);
  assert.equal(diagnostic.status, 401);
  assert.equal(diagnostic.provider, "groq");
  assert.equal(JSON.stringify(diagnostic).includes("test-groq-key"), false);
});

test("400 is neither retried nor failed over", async (t) => {
  restoreEnvironment(t, ["GROQ_API_KEY", "GEMINI_API_KEY"]);
  process.env.GROQ_API_KEY = "test-groq-key";
  process.env.GEMINI_API_KEY = "test-gemini-key";

  let calls = 0;
  stubFetch(t, async () => {
    calls++;
    return new Response("invalid request", { status: 400 });
  });

  await assert.rejects(
    askModel([{ role: "user", content: "Hi" }]),
    (error) => error.status === 400
  );
  assert.equal(calls, 1);
});

test("the per-attempt timer stays active while reading the response body", async (t) => {
  let signal;
  stubFetch(t, async (_url, options) => {
    signal = options.signal;
    return {
      ok: true,
      status: 200,
      headers: new Headers(),
      text: () =>
        new Promise((_resolve, reject) => {
          signal.addEventListener(
            "abort",
            () => {
              const error = new Error("aborted");
              error.name = "AbortError";
              reject(error);
            },
            { once: true }
          );
        }),
    };
  });

  await assert.rejects(
    fetchJson("https://provider.test", {}, Date.now() + 30),
    (error) => error.name === "AbortError"
  );
  assert.equal(signal.aborted, true);
});

test("Retry-After accepts seconds and HTTP dates and ignores malformed values", () => {
  assert.equal(parseRetryAfter("2", 1000), 2000);
  assert.equal(parseRetryAfter(new Date(3000).toUTCString(), 1000), 2000);
  assert.equal(parseRetryAfter("not a date", 1000), null);
});

test("an expired primary deadline does not attempt or log a fallback", async (t) => {
  restoreEnvironment(t, ["GROQ_API_KEY", "GEMINI_API_KEY"]);
  process.env.GROQ_API_KEY = "test-groq-key";
  process.env.GEMINI_API_KEY = "test-gemini-key";

  const originalNow = Date.now;
  let now = 1000;
  Date.now = () => now;
  t.after(() => {
    Date.now = originalNow;
  });

  let calls = 0;
  stubFetch(t, async () => {
    calls++;
    now = 21000;
    const error = new Error("timed out");
    error.name = "AbortError";
    throw error;
  });

  const originalError = console.error;
  const logs = [];
  console.error = (...args) => logs.push(args);
  t.after(() => {
    console.error = originalError;
  });

  await assert.rejects(
    askModel([{ role: "user", content: "Hi" }]),
    (error) => error.name === "AbortError"
  );
  assert.equal(calls, 1);
  assert.equal(logs.length, 0);
});
