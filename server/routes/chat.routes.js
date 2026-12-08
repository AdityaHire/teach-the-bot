const express = require("express");
const mongoose = require("mongoose");
const Session = require("../models/Session");
const { getBotReply } = require("../services/llm.service");
const { BEGINNER_PROMPT } = require("../prompts/beginner.ts");

const router = express.Router();

router.post("/", async (req, res, next) => {
  try {
    const { sessionId, message } = req.body ?? {};
    const text = typeof message === "string" ? message.trim() : "";

    if (!mongoose.isValidObjectId(sessionId)) {
      return res.status(400).json({ error: "invalid session id" });
    }

    if (!text) {
      return res.status(400).json({ error: "message is required" });
    }

    if (text.length > 4000) {
      return res.status(400).json({ error: "message is too long" });
    }

    const session = await Session.findById(sessionId).lean();
    if (!session) return res.status(404).json({ error: "not found" });

    const history = session.messages.map(({ role, content }) => ({
      role,
      content,
    }));
    const messages = [
      { role: "system", content: BEGINNER_PROMPT },
      ...history,
      { role: "user", content: text },
    ];

    let reply;
    try {
      reply = await getBotReply(messages);
    } catch (err) {
      console.error("Chat error:", err.message);
      return res.status(502).json({ error: "Could not get a reply" });
    }

    if (typeof reply !== "string") {
      console.error("Chat error: model returned an invalid reply");
      return res.status(502).json({ error: "Could not get a reply" });
    }

    if (reply.length > 4000) {
      return res.status(502).json({ error: "reply is too long" });
    }

    const turn = [
      { role: "user", content: text },
      { role: "assistant", content: reply },
    ];
    const saved = await Session.findByIdAndUpdate(
      sessionId,
      { $push: { messages: { $each: turn } } },
      { runValidators: true }
    );

    if (!saved) return res.status(404).json({ error: "not found" });

    res.json({ reply });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
