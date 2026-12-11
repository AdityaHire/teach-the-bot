const assert = require("node:assert/strict");
const { test } = require("node:test");
const { parseResult, scoreSession } = require("../services/score.service");

test("parseResult accepts fenced JSON and validates the result shape", () => {
  assert.deepEqual(
    parseResult(
      'Sure: ```json\n{"score":8,"strong":["Clear"],"gaps":["Add detail"]}\n```'
    ),
    { score: 8, strong: ["Clear"], gaps: ["Add detail"] }
  );
  assert.equal(parseResult("oops"), null);
  assert.equal(
    parseResult('{"score":7.5,"strong":["Clear"],"gaps":["Add detail"]}'),
    null
  );
  assert.equal(
    parseResult('{"score":11,"strong":["Clear"],"gaps":["Add detail"]}'),
    null
  );
  assert.equal(
    parseResult('{"score":7,"strong":[],"gaps":["Add detail"]}'),
    null
  );
});

test("scoreSession retries bad JSON and stops after three attempts", async () => {
  let attempts = 0;
  const valid = await scoreSession(
    "Closures",
    [{ role: "user", content: "A closure remembers scope." }],
    async () => {
      attempts++;
      if (attempts === 1) return "oops";
      return '{"score":7,"strong":["Clear"],"gaps":["Give an example"]}';
    }
  );
  assert.deepEqual(valid, {
    score: 7,
    strong: ["Clear"],
    gaps: ["Give an example"],
  });
  assert.equal(attempts, 2);

  attempts = 0;
  const invalid = await scoreSession("Closures", [], async () => {
    attempts++;
    return "oops";
  });
  assert.equal(invalid, null);
  assert.equal(attempts, 3);
});
