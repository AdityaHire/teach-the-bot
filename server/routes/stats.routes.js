const router = require("express").Router();
const mongoose = require("mongoose");
const Session = require("../models/Session");
const { getStats, setStats } = require("../services/statsCache");

router.get("/", async (req, res, next) => {
  try {
    const hit = getStats(req.user.id);
    if (hit) return res.json(hit);

    const stats = await Session.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.user.id),
          "result.score": { $type: "number" },
        },
      },
      {
        $group: {
          _id: "$topic",
          average: { $avg: "$result.score" },
          sessions: { $sum: 1 },
        },
      },
    ]);
    setStats(req.user.id, stats);
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
