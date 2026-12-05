const mongoose = require("mongoose");

function handleShutdown(server) {
  let shuttingDown = false;

  const shutdown = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;

    console.log(`${signal} received. Shutting down...`);

    const forceExit = setTimeout(() => process.exit(1), 10000);
    forceExit.unref();

    server.close(async (error) => {
      if (error) {
        console.error("Server close failed:", error.message);
        process.exit(1);
      }

      try {
        await mongoose.connection.close();
        console.log("Closed server and database");
        process.exit(0);
      } catch (closeError) {
        console.error("Database close failed:", closeError.message);
        process.exit(1);
      }
    });
  };

  process.once("SIGINT", () => shutdown("SIGINT"));
  process.once("SIGTERM", () => shutdown("SIGTERM"));
}

module.exports = handleShutdown;
