require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db");
const handleShutdown = require("./config/shutdown");

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await connectDB();
    const server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
    handleShutdown(server);
  } catch (err) {
    console.error("Startup failed:", err.message);
    process.exit(1);
  }
}

start();
