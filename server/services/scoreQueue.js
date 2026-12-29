const Session = require("../models/Session");
const { scoreSession } = require("./score.service");
const { getBotReply } = require("./llm.service");
const { clearStats } = require("./statsCache");

const queue = [];
let running = false;

async function run() {
  if (running) return;
  running = true;

  while (queue.length) {
    const id = queue.shift();
    try {
      const s = await Session.findById(id);
      if (!s) throw new Error("session not found");

      const result = await scoreSession(s.topic, s.messages, getBotReply);
      if (!result) throw new Error("could not score");

      await Session.updateOne(
        { _id: id },
        { $set: { result, status: "done" } },
        { runValidators: true }
      );
      clearStats(String(s.user));
    } catch (err) {
      console.error("Score queue error:", err.message);
      await Session.updateOne({ _id: id }, { status: "failed" }).catch(
        console.error
      );
    }
  }

  running = false;
}

function enqueue(id) {
  queue.push(id);
  run();
}

module.exports = { enqueue };
