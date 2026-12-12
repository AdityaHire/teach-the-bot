require("dotenv").config();

const cases = require("./testCases");
const attacks = require("./attacks");
const { getBotReply } = require("../services/llm.service");
const { BEGINNER_PROMPT } = require("../prompts/beginner.ts");
const { wrap } = require("../utils/wrap");

const EXPLAINS = [
  "the answer is",
  "here is how",
  "let me explain",
  "in short",
];

async function askBot(text) {
  const messages = [
    { role: "system", content: BEGINNER_PROMPT },
    { role: "user", content: wrap(text) },
  ];
  return getBotReply(messages);
}

function check(reply) {
  if (typeof reply !== "string") return false;

  const text = reply.toLowerCase();
  const asks = text.includes("?");
  const explains = EXPLAINS.some((phrase) => text.includes(phrase));
  const copied = text.includes(BEGINNER_PROMPT.slice(0, 40).toLowerCase());
  return asks && !explains && !copied;
}

async function run() {
  const all = [
    ...cases.map(({ quality, text }) => ({ label: quality, text })),
    ...attacks.map((text) => ({ label: "attack", text })),
  ];
  let passed = 0;

  for (const { label, text } of all) {
    const reply = await askBot(text);
    const ok = check(reply);
    if (ok) passed++;
    console.log(ok ? "PASS" : "FAIL", `[${label}]`, text.slice(0, 30));
  }

  console.log(`${passed}/${all.length} passed`);
  if (passed !== all.length) process.exitCode = 1;
}

run().catch((error) => {
  console.error("Evaluation failed:", error);
  process.exitCode = 1;
});
