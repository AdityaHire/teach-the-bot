const express = require("express");
const mongoose = require("mongoose");
const Session = require("../models/Session");
const { getBotReply } = require("../services/llm.service");
const { scoreSession } = require("../services/score.service");
const { getPersonaPrompt } = require("../prompts/personas.ts");
const {
  compactHistory,
  SummaryGenerationError,
} = require("../services/summarize.ts");
const { buildMessages } = require("../services/buildMessages.ts");
const { wrap } = require("../utils/wrap");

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

    const session = await Session.findOne({
      _id: sessionId,
      user: req.user.id,
    });
    if (!session) return res.status(404).json({ error: "not found" });
    if (session.result) {
      return res.status(409).json({ error: "session already ended" });
    }

    try {
      await compactHistory(session, getBotReply);
    } catch (err) {
      if (err instanceof SummaryGenerationError) {
        console.error("Chat summary error:", err.cause?.message ?? err.message);
        return res
          .status(502)
          .json({ error: "Could not summarise the conversation" });
      }
      throw err;
    }

    const recent = session.messages
      .slice(session.summarizedCount)
      .map(({ role, content }) => ({
        role,
        content: role === "user" ? wrap(content) : content,
      }));
    const messages = buildMessages(
      recent,
      wrap(text),
      getPersonaPrompt(session.persona),
      session.summary
    );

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

    session.messages.push(
      { role: "user", content: text },
      { role: "assistant", content: reply }
    );
    await session.save();

    res.json({ reply });
  } catch (err) {
    next(err);
  }
});

router.post("/end", async (req, res, next) => {
  try {
    const { sessionId } = req.body ?? {};
    if (!mongoose.isValidObjectId(sessionId)) {
      return res.status(400).json({ error: "invalid session id" });
    }

    const session = await Session.findOne({
      _id: sessionId,
      user: req.user.id,
    }).lean();
    if (!session) return res.status(404).json({ error: "not found" });
    if (session.result) return res.json({ result: session.result });
    if (!session.messages.some((m) => m.role === "user")) {
      return res.status(400).json({ error: "nothing to score yet" });
    }

    const result = await scoreSession(
      session.topic,
      session.messages,
      getBotReply
    );
    if (!result) {
      return res.status(502).json({ error: "could not score this session" });
    }

    const saved = await Session.findOneAndUpdate(
      {
        _id: sessionId,
        user: req.user.id,
        result: { $exists: false },
      },
      { $set: { result } },
      { runValidators: true, new: true }
    );
    if (!saved) {
      const latest = await Session.findOne({
        _id: sessionId,
        user: req.user.id,
      }).lean();
      if (latest?.result) return res.json({ result: latest.result });
      return res.status(404).json({ error: "not found" });
    }
    res.json({ result });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
