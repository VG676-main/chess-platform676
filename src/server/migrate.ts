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
    const directory = path.join(process.cwd(), "migrations");
    const files = (await readdir(directory))
      .filter((file) => file.endsWith(".sql"))
      .sort();

    for (const file of files) {
      const sql = await readFile(path.join(directory, file), "utf8");
      await client.query(sql);
    }
  } finally {
    await client.end();
  }
}
