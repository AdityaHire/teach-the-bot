const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true, maxlength: 4000 },
  },
  { _id: false, timestamps: { createdAt: true, updatedAt: false } }
);

const resultSchema = new mongoose.Schema(
  {
    score: { type: Number, required: true, min: 0, max: 10 },
    strong: { type: [String], default: [] },
    gaps: { type: [String], default: [] },
  },
  { _id: false }
);

const sessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    topic: { type: String, required: true, trim: true, maxlength: 100 },
    persona: {
      type: String,
      enum: ["curious", "skeptic", "sleepy"],
      default: "curious",
    },
    summary: { type: String, default: "" },
    summarizedCount: { type: Number, default: 0 },
    messages: { type: [messageSchema], default: [] },
    status: {
      type: String,
      enum: ["open", "scoring", "done", "failed"],
      default: "open",
    },
    result: { type: resultSchema, default: undefined },
  },
  { timestamps: true }
);

sessionSchema.index({ user: 1, createdAt: -1, _id: -1 });
sessionSchema.index({ user: 1, topic: 1, createdAt: -1 });

module.exports = mongoose.model("Session", sessionSchema);
