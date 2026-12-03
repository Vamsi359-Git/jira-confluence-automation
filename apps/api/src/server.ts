import { app } from "./app.ts";
import { closeDatabasePool } from "./config/database.ts";
import { loadConfig } from "./config/load-config.ts";

loadConfig();

const port = Number(process.env.PORT ?? 3000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

const server = app.listen(port, () => {
  console.log(`[api] listening on port ${port}`);
});

function shutdown() {
  server.close((error) => {
    if (error) {
      console.error("[api] failed to close HTTP server");
      process.exitCode = 1;
    }

    void closeDatabasePool().catch(() => {
      console.error("[api] failed to close database pool");
      process.exitCode = 1;
    });
  });
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);