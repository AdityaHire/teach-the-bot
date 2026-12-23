const express = require("express");
const mongoose = require("mongoose");
const Session = require("../models/Session");
const validate = require("../middleware/validate");
const { sessionSchema } = require("../validation/session.schema");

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
    const sessions = await Session.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .select("topic persona createdAt result");
    res.json(sessions);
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

module.exports = router;
