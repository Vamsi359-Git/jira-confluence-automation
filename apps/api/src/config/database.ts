import { Pool } from "pg";

let pool: Pool | undefined;

export async function checkDatabaseConnection(): Promise<void> {
  const databasePool = getDatabasePool();
  await databasePool.query("SELECT 1");
}

export async function closeDatabasePool(): Promise<void> {
  if (!pool) {
    return;
  }

  const databasePool = pool;
  pool = undefined;
  await databasePool.end();
}

function getDatabasePool(): Pool {
  if (pool) {
    return pool;
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is required for PostgreSQL access");
  }

  pool = new Pool({
    connectionString,
    allowExitOnIdle: true,
  });
  return pool;
}
