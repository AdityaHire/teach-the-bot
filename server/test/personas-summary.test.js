const assert = require("node:assert/strict");
const { test } = require("node:test");
const Session = require("../models/Session");
const { getPersonaPrompt } = require("../prompts/personas.ts");
const { compactHistory, needsSummary } = require("../services/summarize.ts");

test("persona prompts retain beginner rules and fall back for unknown IDs", () => {
  const skepticPrompt = getPersonaPrompt("skeptic");
  assert.match(skepticPrompt, /Ask one question at a time\. Never explain\./);
  assert.match(skepticPrompt, /Skeptical Student/);
  assert.match(getPersonaPrompt("unknown"), /Curious Kid/);
});

test("sessions default to the curious persona and initialize summary state", () => {
  const session = new Session({ topic: "Closures" });
  assert.equal(session.persona, "curious");
  assert.equal(session.summary, "");
  assert.equal(session.summarizedCount, 0);
});

test("summary compaction waits for the threshold and keeps two full turns", async () => {
  const messages = Array.from({ length: 12 }, (_, index) => ({
    role: index % 2 === 0 ? "user" : "assistant",
    content: `message ${index + 1}`,
  }));
  let saveCalls = 0;
  const session = {
    messages,
    summary: "",
    summarizedCount: 0,
    save: async () => {
      saveCalls++;
    },
  };
  let summaryMessages;
  const ask = async (value) => {
    summaryMessages = value;
    return "The student explained closures.";
  };

  assert.equal(
    needsSummary({ ...session, messages: messages.slice(0, 11) }),
    false
  );
  assert.equal(needsSummary(session), true);

  await compactHistory(session, ask);

  assert.equal(summaryMessages[0].role, "system");
  const context = JSON.parse(summaryMessages[1].content);
  assert.equal(context.messages.length, 8);
  assert.equal(context.messages[0].content, "message 1");
  assert.equal(session.summary, "The student explained closures.");
  assert.equal(session.summarizedCount, 8);
  assert.equal(session.messages.length - session.summarizedCount, 4);
  assert.equal(saveCalls, 1);
});

test("summary compaction does not split an incomplete turn", async () => {
  const messages = Array.from({ length: 13 }, (_, index) => ({
    role: index % 2 === 0 ? "user" : "assistant",
    content: `message ${index + 1}`,
  }));
  const session = {
    messages,
    summary: "",
    summarizedCount: 0,
    save: async () => {},
  };
  let summarizedCount;

  await compactHistory(session, async (summaryRequest) => {
    summarizedCount = JSON.parse(summaryRequest[1].content).messages.length;
    return "Summary";
  });

  assert.equal(summarizedCount, 8);
  assert.equal(session.summarizedCount, 8);
  assert.deepEqual(
    session.messages.slice(session.summarizedCount).map(({ role }) => role),
    ["user", "assistant", "user", "assistant", "user"]
  );
});
