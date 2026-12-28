const express = require("express");
const mongoose = require("mongoose");
const Session = require("../models/Session");
const User = require("../models/User");
const Usage = require("../models/Usage");
const { askModel, getBotReply } = require("../services/llm.service");
const { scoreSession } = require("../services/score.service");
const { getPersonaPrompt } = require("../prompts/personas.ts");
const {
  compactHistory,
  SummaryGenerationError,
} = require("../services/summarize.ts");
const { buildMessages } = require("../services/buildMessages.ts");
const { wrap } = require("../utils/wrap");
const validate = require("../middleware/validate");
const { chatSchema, endChatSchema } = require("../validation/chat.schema");
const { clearStats } = require("../services/statsCache");
const { getPastGaps, gapNote } = require("../services/gaps");

const router = express.Router();

router.post("/", validate(chatSchema), async (req, res, next) => {
  try {
    const { sessionId, message } = req.body ?? {};
    const text = message;

    if (!mongoose.isValidObjectId(sessionId)) {
      return res.status(400).json({ error: "invalid session id" });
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

    let gaps = [];
    try {
      gaps = await getPastGaps({
        userId: req.user.id,
        topic: session.topic,
        sessionId: session._id,
      });
    } catch (err) {
      console.error("Gap memory error:", err.message);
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
      getPersonaPrompt(session.persona) + gapNote(gaps),
      session.summary
    );

    let reply;
    let tokens;
    try {
      ({ reply, tokens } = await askModel(messages));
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

    if (Number.isFinite(tokens) && tokens > 0) {
      await User.updateOne(
        { _id: req.user.id },
        { $inc: { tokensUsed: tokens } }
      );
      if (mongoose.connection.readyState === 1) {
        try {
          await Usage.create({ user: req.user.id, totalTokens: tokens });
        } catch (err) {
          console.error("Usage tracking error:", err.message);
        }
      }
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

router.post("/end", validate(endChatSchema), async (req, res, next) => {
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
    clearStats(req.user.id);
    res.json({ result });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
