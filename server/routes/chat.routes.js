const express = require("express");
const { getBotReply } = require("../services/llm.service");
const { buildMessages } = require("../services/buildMessages.ts");

const router = express.Router();

router.post("/", async (req, res) => {
  const { message } = req.body;

  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "message is required" });
  }

  try {
    const reply = await getBotReply(buildMessages([], message));
    res.json({ reply });
  } catch (err) {
    console.error("Chat error:", err.message);
    res.status(err.status || 500).json({ error: "Could not get a reply" });
  }
});

module.exports = router;
