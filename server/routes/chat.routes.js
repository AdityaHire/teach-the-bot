const express = require("express");
const { getBotReply } = require("../services/llm.service");
const { BEGINNER_PROMPT } = require("../prompts/beginner.ts");
const { buildMessages, withSystem } = require("../services/buildMessages.ts");

const router = express.Router();

function validateHistory(history) {
  if (!Array.isArray(history)) {
    return "history must be an array";
  }

  const ok = history.every(
    (item) =>
      item !== null &&
      typeof item === "object" &&
      !Array.isArray(item) &&
      ["user", "assistant"].includes(item.role) &&
      typeof item.content === "string" &&
      item.content.trim()
  );

  return ok ? null : "each item needs role and non-empty content";
}

router.post("/", async (req, res) => {
  const body = req.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ error: "request body must be an object" });
  }

  const { message, history = [] } = body;

  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "message is required" });
  }

  const historyError = validateHistory(history);
  if (historyError) {
    return res.status(400).json({ error: historyError });
  }

  try {
    const messages = withSystem(
      BEGINNER_PROMPT,
      buildMessages(history, message)
    );
    const reply = await getBotReply(messages);
    res.json({ reply });
  } catch (err) {
    console.error("Chat error:", err.message);
    res.status(502).json({ error: "Could not get a reply" });
  }
});

module.exports = router;
