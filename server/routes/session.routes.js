const express = require("express");
const mongoose = require("mongoose");
const Session = require("../models/Session");

const router = express.Router();

router.post("/", async (req, res, next) => {
  try {
    const { topic } = req.body ?? {};

    if (typeof topic !== "string" || !topic.trim()) {
      return res.status(400).json({ error: "topic is required" });
    }

    if (topic.trim().length > 100) {
      return res.status(400).json({ error: "topic is too long" });
    }

    const session = await Session.create({ topic });
    res.status(201).json({ session });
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

    const session = await Session.findById(id).lean();
    if (!session) return res.status(404).json({ error: "not found" });

    res.json({ session });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
