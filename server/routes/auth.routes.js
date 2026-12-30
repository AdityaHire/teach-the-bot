const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const auth = require("../middleware/auth");
const validate = require("../middleware/validate");
const { signupSchema, loginSchema } = require("../validation/auth.schema");

const router = express.Router();
const COST = 12;
const isProd =
  process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);
const cookieOptions = {
  httpOnly: true,
  sameSite: isProd ? "none" : "lax",
  secure: isProd,
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

router.post("/signup", validate(signupSchema), async (req, res, next) => {
  try {
    const passwordHash = await bcrypt.hash(req.body.password, COST);
    const user = await User.create({
      email: req.body.email,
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

router.post("/login", validate(loginSchema), async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email }).select(
      "+passwordHash"
    );
    const ok =
      user && (await bcrypt.compare(req.body.password, user.passwordHash));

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

router.get("/me", auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("email");
    if (!user) {
      return res.status(401).json({ error: "not logged in" });
    }

    res.json({
      user: { id: user._id.toString(), email: user.email },
    });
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
