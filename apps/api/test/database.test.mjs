import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { Pool } from "pg";
import {
  checkDatabaseConnection,
  closeDatabasePool,
} from "../dist/config/database.js";

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
if (!testDatabaseUrl) {
  throw new Error(
    "TEST_DATABASE_URL is required; set it to a disposable local PostgreSQL database.",
  );
}

const parsedDatabaseUrl = new URL(testDatabaseUrl);
if (
  parsedDatabaseUrl.protocol !== "postgres:" &&
  parsedDatabaseUrl.protocol !== "postgresql:"
) {
  throw new Error("TEST_DATABASE_URL must use the PostgreSQL protocol.");
}

const previousDatabaseUrl = process.env.DATABASE_URL;
process.env.DATABASE_URL = testDatabaseUrl;

const apiDirectory = fileURLToPath(new URL("../", import.meta.url));
const migrationCliPath = fileURLToPath(
  new URL(
    "../../../node_modules/node-pg-migrate/bin/node-pg-migrate.js",
    import.meta.url,
  ),
);
const schemaName = `test_migration_${randomUUID().replaceAll("-", "")}`;
const databasePool = new Pool({ connectionString: testDatabaseUrl });
let schemaCreated = false;

after(async () => {
  try {
    if (schemaCreated) {
      await databasePool.query(`DROP SCHEMA IF EXISTS "${schemaName}" CASCADE`);
    }
  } finally {
    try {
      await databasePool.end();
    } finally {
      await closeDatabasePool();
      if (previousDatabaseUrl === undefined) {
        delete process.env.DATABASE_URL;
      } else {
        process.env.DATABASE_URL = previousDatabaseUrl;
      }
    }
  }
});

test("API database readiness can connect to PostgreSQL", async () => {
  await checkDatabaseConnection();
});

test("a fresh schema migrates and rolls back cleanly", async () => {
  schemaCreated = true;
  runMigration("up", true);

  const migratedTables = await readTableNames();
  assert.deepEqual(migratedTables, [
    "active_reporting_dataset",
    "confluence_activity",
    "pgmigrations",
    "refresh_attempts",
    "reporting_datasets",
    "sla_measurements",
    "team_members",
    "tickets",
  ]);

  runMigration("down", true);
  assert.deepEqual(await readTableNames(), ["pgmigrations"]);
});

test("migration configuration failures return a nonzero result", () => {
  const result = spawnSync(
    process.execPath,
    [migrationCliPath, "up", "--migrations-dir", "migrations"],
    {
      cwd: apiDirectory,
      env: { ...process.env, DATABASE_URL: "" },
      encoding: "utf8",
    },
  );

  assert.equal(result.error, undefined);
  assert.notEqual(result.status, 0);
  assert.match(`${result.stdout}\n${result.stderr}`, /DATABASE_URL/);
});

function runMigration(direction, createSchema = false) {
  const args = [
    migrationCliPath,
    direction,
    "--migrations-dir",
    "migrations",
    "--schema",
    schemaName,
  ];
  if (createSchema) {
    args.push("--create-schema");
  }

  const result = spawnSync(process.execPath, args, {
    cwd: apiDirectory,
    env: { ...process.env, DATABASE_URL: testDatabaseUrl },
    encoding: "utf8",
  });
  assert.equal(result.error, undefined);
  assert.equal(
    result.status,
    0,
    result.stderr || `Database migration ${direction} failed.`,
  );
}

async function readTableNames() {
  const result = await databasePool.query(
    `SELECT table_name
     FROM information_schema.tables
     WHERE table_schema = $1 AND table_type = 'BASE TABLE'
     ORDER BY table_name`,
    [schemaName],
  );
  return result.rows.map((row) => row.table_name);
}
