const SYSTEM_PROMPT = require("../config/prompt");

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

async function getBotReply(messages) {
  const system = { role: "system", content: SYSTEM_PROMPT };

  const res = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
      messages: [system, ...messages],
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    const err = new Error(`AI error ${res.status}: ${detail}`);
    err.status = 502;
    throw err;
  }

  const data = await res.json();
  return data.choices[0].message.content;
}

module.exports = { getBotReply };
