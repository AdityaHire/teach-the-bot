const { z } = require("zod");

const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(254)
  .email("Enter a valid email");

const passwordMax = (value) => Buffer.byteLength(value, "utf8") <= 72;

const signupSchema = z.object({
  email,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .refine(passwordMax, "Password is too long"),
});

const loginSchema = z.object({
  email,
  password: z
    .string()
    .min(1, "Password is required")
    .refine(passwordMax, "Password is too long"),
});

module.exports = { signupSchema, loginSchema };
