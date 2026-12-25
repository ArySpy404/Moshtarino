import mongoose from "mongoose";
import app from "./app.js";
import { connectDB } from "./config/database.js";
import { env } from "./config/env.js";
import { sessionStore } from "./config/session.js";

async function startServer() {
  try {
    await connectDB();

    const server = app.listen(env.PORT, () => {
      console.log(`Moshtarino API running on port ${env.PORT}`);
    });

    const shutdown = (signal) => {
      console.log(`${signal} received, shutting down gracefully`);
      server.close(async () => {
        try {
          await mongoose.disconnect();
          await sessionStore.close();
        } finally {
          process.exit(0);
        }
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));

    return server;
  } catch (err) {
    console.error("Server startup failed:", err.message);
    process.exit(1);
  }
}

export default startServer();
