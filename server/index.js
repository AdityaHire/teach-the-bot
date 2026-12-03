const express = require("express");
const app = express();

const PORT = 5000;

app.use(express.json());

app.get("/", (req, res) => {
 res.send("Hello from Teach the Bot");
});

app.post("/api/chat", (req, res) => {
 res.json({ reply: "Bot not connected yet" });
});

app.listen(PORT, () => {
 console.log(`Server running on port ${PORT}`);
});