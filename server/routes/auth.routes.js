const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();
const COST = 12;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function validateSignup(body) {
  const { email, password } = body || {};
  if (typeof email !== "string" || typeof password !== "string") return null;

  const e = email.trim().toLowerCase();
  if (e.length > 254 || !EMAIL_RE.test(e)) return null;
  if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) return null;

  return { email: e, password };
}

function validateLogin(body) {
  const { email, password } = body || {};
  if (typeof email !== "string" || typeof password !== "string") return null;

  const e = email.trim().toLowerCase();
  if (!e || e.length > 254 || !EMAIL_RE.test(e)) return null;
  if (!password) return null;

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

router.post("/login", async (req, res, next) => {
  try {
    const input = validateLogin(req.body);
    if (!input) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const user = await User.findOne({ email: input.email }).select("+passwordHash");
    const ok = user && (await bcrypt.compare(input.password, user.passwordHash));

    if (!ok) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    if (!process.env.JWT_SECRET) {
      const error = new Error("JWT_SECRET is missing");
      error.status = 500;
      throw error;
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("token", token, cookieOptions);
    res.json({ id: user._id, email: user.email });
  } catch (err) {
    next(err);
  }
});

router.post("/logout", (req, res) => {
  const options = { ...cookieOptions };
  delete options.maxAge;
  res.clearCookie("token", options);
  res.json({ message: "Logged out" });
});

module.exports = router;
