require("dotenv").config();
const mongoose = require("mongoose");
const Session = require("../models/Session");

async function main() {
  const mongoUri = process.env.MONGO_URI;
  const userId = process.env.EXPLAIN_USER_ID;
  if (!mongoUri) throw new Error("MONGO_URI is required");
  if (!mongoose.isValidObjectId(userId)) {
    throw new Error("EXPLAIN_USER_ID must be a valid MongoDB ObjectId");
  }

  await mongoose.connect(mongoUri);
  const result = await Session.find({ user: userId })
    .sort({ createdAt: -1, _id: -1 })
    .limit(11)
    .lean()
    .explain("executionStats");
  const s = result.executionStats;
  console.log({
    returned: s.nReturned,
    docsExamined: s.totalDocsExamined,
    keysExamined: s.totalKeysExamined,
    timeMs: s.executionTimeMillis,
  });
  console.dir(result.queryPlanner.winningPlan, { depth: null });
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
