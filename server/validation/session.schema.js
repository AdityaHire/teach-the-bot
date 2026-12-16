const { z } = require("zod");
const { PERSONAS } = require("../prompts/personas.ts");

const sessionSchema = z.object({
  topic: z.string().trim().min(1, "Topic is required").max(100),
  persona: z.enum(Object.keys(PERSONAS)).optional(),
});

module.exports = { sessionSchema };
