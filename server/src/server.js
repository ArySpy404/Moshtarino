import app from "./app.js";
import { connectDB } from "./config/database.js";
import { env } from "./config/env.js";

async function startServer() {
  try {
    await connectDB();

    app.listen(env.PORT, () => {
      console.log(`Moshtarino API running on port ${env.PORT}`);
    });
  } catch (err) {
    console.error("Server startup failed:", err.message);
  }
}

export default startServer();
