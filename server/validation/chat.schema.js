const { z } = require("zod");

const chatSchema = z.object({
  sessionId: z.string().min(1, "Session ID is required"),
  message: z.string().trim().min(1, "Message is required").max(4000),
});

const endChatSchema = z.object({
  sessionId: z.string().min(1, "Session ID is required"),
});

module.exports = { chatSchema, endChatSchema };
