const express = require("express");
const mongoose = require("mongoose");
const Session = require("../models/Session");
const validate = require("../middleware/validate");
const { sessionSchema } = require("../validation/session.schema");
const { clearStats } = require("../services/statsCache");

const router = express.Router();

router.post("/", validate(sessionSchema), async (req, res, next) => {
  try {
    const { topic, persona } = req.body ?? {};

    const session = await Session.create({
      topic,
      persona,
      user: req.user.id,
    });
    res.status(201).json({ session });
  } catch (err) {
    next(err);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const n = Number(req.query.page);
    const page = Number.isInteger(n) && n > 0 ? n : 1;
    const limit = 10;
    const rows = await Session.find({ user: req.user.id })
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit + 1)
      .select("topic persona createdAt result")
      .lean();
    res.json({
      sessions: rows.slice(0, limit),
      page,
      hasMore: rows.length > limit,
    });
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "invalid session id" });
    }

    const session = await Session.findOne({
      _id: id,
      user: req.user.id,
    }).lean();
    if (!session) return res.status(404).json({ error: "not found" });

    res.json({ session });
  } catch (err) {
    next(err);
  }
});

router.get("/:id/status", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "invalid session id" });
    }

    const s = await Session.findOne({
      _id: id,
      user: req.user.id,
    })
      .select("topic persona status result")
      .lean();
    if (!s) return res.status(404).json({ error: "not found" });

    res.json({ ...s, status: s.result ? "done" : s.status || "open" });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "invalid session id" });
    }

    const deleted = await Session.findOneAndDelete({
      _id: id,
      user: req.user.id,
    }).lean();
    if (!deleted) return res.status(404).json({ error: "not found" });

    clearStats(req.user.id);
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

router.delete("/", async (req, res, next) => {
  try {
    const result = await Session.deleteMany({ user: req.user.id });
    clearStats(req.user.id);
    res.json({ deletedCount: result.deletedCount ?? 0 });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
