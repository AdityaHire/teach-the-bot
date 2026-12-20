const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta";
const REQUEST_TIMEOUT_MS = 8000;
const REQUEST_DEADLINE_MS = 20000;
const MAX_ATTEMPTS = 2;
const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504]);
const TRANSIENT_NETWORK_CODES = new Set([
  "ECONNRESET",
  "ETIMEDOUT",
  "EAI_AGAIN",
]);

function parseRetryAfter(value, now = Date.now()) {
  const trimmed = typeof value === "string" ? value.trim() : "";
  if (!trimmed) return null;

  const seconds = Number(trimmed);
  if (Number.isFinite(seconds)) {
    const delay = seconds * 1000;
    return Number.isFinite(delay) ? Math.max(0, delay) : null;
  }

  const date = Date.parse(trimmed);
  return Number.isNaN(date) ? null : Math.max(0, date - now);
}

function createDeadlineError() {
  const error = new Error("AI request deadline exceeded");
  error.code = "AI_DEADLINE_EXCEEDED";
  return error;
}

function createConfigError(keyName) {
  const error = new Error(`${keyName} is missing`);
  error.name = "ConfigurationError";
  error.code = `MISSING_${keyName}`;
  return error;
}

function createResponseError(provider) {
  const error = new Error(`${provider} returned an invalid response`);
  error.name = "AIProviderResponseError";
  return error;
}

function httpError(response) {
  const error = new Error(`AI provider returned HTTP ${response.status}`);
  error.name = "AIProviderError";
  error.status = response.status;
  error.retryAfterMs = parseRetryAfter(response.headers.get("retry-after"));
  return error;
}

function isRetryable(error) {
  return (
    error?.name === "AbortError" ||
    TRANSIENT_NETWORK_CODES.has(error?.cause?.code) ||
    RETRYABLE_STATUSES.has(error?.status)
  );
}

async function fetchJson(url, options, deadline) {
  const remainingMs = deadline - Date.now();
  if (!Number.isFinite(remainingMs) || remainingMs <= 0) {
    throw createDeadlineError();
  }

  const controller = new AbortController();
  const timeoutMs = Math.min(REQUEST_TIMEOUT_MS, remainingMs);
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    const body = await response.text();

    if (!response.ok) throw httpError(response);

    try {
      return JSON.parse(body);
    } catch (cause) {
      const error = createResponseError("AI provider");
      error.cause = cause;
      throw error;
    }
  } finally {
    clearTimeout(timer);
  }
}

function tokenCount(value) {
  return Number.isFinite(value) && value >= 0 ? value : null;
}

async function callGroq(messages, deadline) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw createConfigError("GROQ_API_KEY");

  const data = await fetchJson(
    GROQ_URL,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
        messages,
      }),
    },
    deadline
  );

  const reply = data.choices?.[0]?.message?.content;
  if (typeof reply !== "string" || !reply.trim()) {
    throw createResponseError("Groq");
  }

  return { reply, tokens: tokenCount(data.usage?.total_tokens) };
}

function toGeminiContents(messages) {
  const systemInstruction = messages
    .filter((message) => message.role === "system")
    .map((message) => message.content)
    .join("\n\n");
  const contents = [];

  for (const message of messages) {
    if (message.role === "system") continue;

    const role = message.role === "assistant" ? "model" : "user";
    const previous = contents[contents.length - 1];
    if (previous?.role === role) {
      previous.parts[0].text += `\n\n${message.content}`;
    } else {
      contents.push({ role, parts: [{ text: message.content }] });
    }
  }

  return { systemInstruction, contents };
}

async function callGemini(messages, deadline) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw createConfigError("GEMINI_API_KEY");

  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  const url = `${GEMINI_URL}/models/${encodeURIComponent(model)}:generateContent`;
  const { systemInstruction, contents } = toGeminiContents(messages);
  const body = { contents };
  if (systemInstruction) {
    body.systemInstruction = { parts: [{ text: systemInstruction }] };
  }

  const data = await fetchJson(
    url,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(body),
    },
    deadline
  );

  const reply = data.candidates?.[0]?.content?.parts
    ?.map((part) => part.text)
    .filter((text) => typeof text === "string")
    .join("");
  if (typeof reply !== "string" || !reply.trim()) {
    throw createResponseError("Gemini");
  }

  return { reply, tokens: tokenCount(data.usageMetadata?.totalTokenCount) };
}

function shouldFailover(error) {
  return isRetryable(error) || [401, 403].includes(error?.status);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function withRetry(fn, deadline, tries = MAX_ATTEMPTS) {
  for (let attempt = 0; attempt < tries; attempt++) {
    if (Date.now() >= deadline) throw createDeadlineError();

    try {
      return await fn();
    } catch (error) {
      if (attempt === tries - 1 || !isRetryable(error)) throw error;

      const backoffMs = 500 * 2 ** attempt + Math.random() * 250;
      const delayMs =
        error.status === 429 && error.retryAfterMs != null
          ? error.retryAfterMs
          : backoffMs;
      if (delayMs >= deadline - Date.now()) throw error;
      await sleep(delayMs);
    }
  }
}

async function askModel(messages) {
  const deadline = Date.now() + REQUEST_DEADLINE_MS;

  try {
    return await withRetry(() => callGroq(messages, deadline), deadline);
  } catch (error) {
    if (!shouldFailover(error) || Date.now() >= deadline) throw error;

    console.error(
      "AI provider failover",
      JSON.stringify({
        provider: "groq",
        type: error.name,
        status: error.status,
        code: error.cause?.code,
      })
    );
    return withRetry(() => callGemini(messages, deadline), deadline);
  }
}

async function getBotReply(messages) {
  const { reply } = await askModel(messages);
  return reply;
}

module.exports = {
  askModel,
  fetchJson,
  getBotReply,
  isRetryable,
  parseRetryAfter,
  withRetry,
};
