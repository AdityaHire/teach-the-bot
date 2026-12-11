const express = require("express");
const cookieParser = require("cookie-parser");
const chatRoutes = require("./routes/chat.routes");
const healthRoutes = require("./routes/health.routes");
const authRoutes = require("./routes/auth.routes");

const app = express();

app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.send("Hello from Teach the Bot");
});

app.use("/api/chat", chatRoutes);
app.use("/api/sessions", require("./routes/session.routes"));
app.use("/api/auth", authRoutes);
app.use("/health", healthRoutes);

module.exports = app;
