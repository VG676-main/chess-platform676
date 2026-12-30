import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { Client } from "pg";

let migrationPromise: Promise<void> | null = null;

export function ensureDatabase(): Promise<void> {
  if (!migrationPromise) {
    migrationPromise = applyMigrations().catch((error) => {
      migrationPromise = null;
      throw error;
    });
  }
  return migrationPromise;
}

async function applyMigrations(): Promise<void> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }

  const client = new Client({ connectionString });
  await client.connect();

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id TEXT PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    const applied = await client.query<{ id: string }>(
      "SELECT id FROM schema_migrations",
    );
    const appliedIds = new Set(applied.rows.map((row) => row.id));

    if (appliedIds.size === 0) {
      const legacy = await client.query<{ exists: boolean }>(
        "SELECT to_regclass('public.players') IS NOT NULL AS exists",
      );
      if (legacy.rows[0]?.exists) {
        await client.query(
          "INSERT INTO schema_migrations (id) VALUES ('001_foundation.sql'), ('002_seed.sql') ON CONFLICT DO NOTHING",
        );
        appliedIds.add("001_foundation.sql");
        appliedIds.add("002_seed.sql");
      }
    }

    const directory = path.join(process.cwd(), "migrations");
    const files = (await readdir(directory))
      .filter((file) => file.endsWith(".sql"))
      .sort();

    for (const file of files) {
      if (appliedIds.has(file)) {
        continue;
      }
      const sql = await readFile(path.join(directory, file), "utf8");
      await client.query("BEGIN");
      try {
        await client.query(sql);
        await client.query("INSERT INTO schema_migrations (id) VALUES ($1)", [
          file,
        ]);
        await client.query("COMMIT");
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }
    }
  } finally {
    await client.end();
  }
}
