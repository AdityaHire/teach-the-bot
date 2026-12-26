const express = require("express");
const mongoose = require("mongoose");
const Usage = require("../models/Usage");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const start = new Date();
    start.setUTCHours(0, 0, 0, 0);
    const [row] = await Usage.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.user.id),
          createdAt: { $gte: start },
        },
      },
      {
        $group: {
          _id: null,
          used: { $sum: "$totalTokens" },
        },
      },
    ]);
    const configuredBudget = Number(process.env.DAILY_TOKEN_BUDGET);
    const budget =
      Number.isFinite(configuredBudget) && configuredBudget > 0
        ? configuredBudget
        : 20000;
    res.json({ used: row?.used ?? 0, budget });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
