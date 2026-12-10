const express = require("express");
const bcrypt = require("bcrypt");
const User = require("../models/User");

const router = express.Router();
const COST = 12;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateSignup(body) {
  const { email, password } = body || {};
  if (typeof email !== "string" || typeof password !== "string") return null;

  const e = email.trim().toLowerCase();
  if (e.length > 254 || !EMAIL_RE.test(e)) return null;
  if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) return null;

  return { email: e, password };
}

router.post("/signup", async (req, res, next) => {
  try {
    const input = validateSignup(req.body);
    if (!input) {
      return res.status(400).json({ error: "invalid email or password" });
    }

    const passwordHash = await bcrypt.hash(input.password, COST);
    const user = await User.create({
      email: input.email,
      passwordHash,
    });

    res.status(201).json({
      user: { id: user._id, email: user.email },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: "email already registered" });
    }
    next(err);
  }
});

module.exports = router;
