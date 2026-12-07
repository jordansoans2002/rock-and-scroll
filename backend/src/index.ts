// Must be the first import: config reads process.env when it is imported
import "dotenv/config";

import { createServer } from "./server/httpServer";
import config from "./config";

async function start() {
  const app = await createServer();
  try {
    await app.listen({ port: config.port, host: "0.0.0.0" });
    console.log(`🚀 Server running on http://0.0.0.0:${config.port}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

start();