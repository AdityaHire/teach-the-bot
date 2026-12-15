const { rateLimit } = require("express-rate-limit");

function positiveLimit(value, fallback) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "too many requests, slow down" },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: positiveLimit(process.env.AUTH_RATE_LIMIT, 5),
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { error: "too many attempts, try later" },
});

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: positiveLimit(process.env.CHAT_RATE_LIMIT, 10),
  standardHeaders: "draft-7",
  legacyHeaders: false,
  keyGenerator: (req) => req.user.id,
  message: { error: "chat limit reached, wait a minute" },
});

module.exports = {
  generalLimiter,
  authLimiter,
  chatLimiter,
};
