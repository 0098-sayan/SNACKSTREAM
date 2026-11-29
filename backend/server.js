const env = require("./src/config/env");
const mongoose = require("mongoose");
const app = require("./src/app");
const connectdb = require("./src/db/db");

async function start() {
  try {
    await connectdb();
  } catch (err) {
    console.error("[db] Could not connect to MongoDB:", err.message);
    process.exit(1);
  }

  const server = app.listen(env.PORT, () => {
    console.log(`[server] SnackStream API listening on http://localhost:${env.PORT} (${env.NODE_ENV}, storage: ${env.STORAGE_DRIVER})`);
  });

  const shutdown = (signal) => {
    console.log(`[server] ${signal} received, shutting down`);
    server.close(async () => {
      await mongoose.connection.close();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

process.on("unhandledRejection", (err) => {
  console.error("[server] Unhandled rejection:", err);
});

start();
