const express = require("express");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const cors = require("cors");
const chatRoutes = require("./routes/chat.routes");
const healthRoutes = require("./routes/health.routes");
const sessionRoutes = require("./routes/session.routes");
const authRoutes = require("./routes/auth.routes");
const auth = require("./middleware/auth");
const logger = require("./middleware/logger");
const errorHandler = require("./middleware/errorHandler");
const statsRoutes = require("./routes/stats.routes");
const usageRoutes = require("./routes/usage.routes");
const {
  generalLimiter,
  authLimiter,
  chatLimiter,
} = require("./middleware/rateLimiters");

const app = express();

const trustProxy = process.env.TRUST_PROXY;
if (typeof trustProxy === "string" && trustProxy.trim() !== "") {
  const proxyHops = Number(trustProxy);
  if (!Number.isSafeInteger(proxyHops) || proxyHops < 0) {
    throw new Error("TRUST_PROXY must be a non-negative integer");
  }
  app.set("trust proxy", proxyHops);
}

const allowedOrigins = (process.env.CLIENT_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(logger);
app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, false);
      callback(null, allowedOrigins.includes(origin));
    },
    credentials: true,
    exposedHeaders: ["Retry-After"],
  })
);
app.use(express.json());
app.use(cookieParser());
app.use(generalLimiter);

app.get("/", (req, res) => {
  res.send("Hello from Teach the Bot");
});

app.use("/api/chat", auth, chatLimiter, chatRoutes);
app.use("/api/sessions", auth, sessionRoutes);
app.use(["/api/auth/login", "/api/auth/signup"], authLimiter);
app.use("/api/auth", authRoutes);
app.use("/health", healthRoutes);
app.use("/api/stats", auth, statsRoutes);
app.use("/api/usage", auth, usageRoutes);
app.use(errorHandler);

module.exports = app;
