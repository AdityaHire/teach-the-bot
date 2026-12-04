const express = require("express");
const chatRoutes = require("./routes/chat.routes");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello from Teach the Bot");
});

app.use("/api/chat", chatRoutes);

module.exports = app;
