import "dotenv/config";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { Client } from "pg";

async function main() {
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

    const players = await client.query("SELECT COUNT(*)::int AS count FROM players");
    const games = await client.query("SELECT COUNT(*)::int AS count FROM games");
    console.log(
      `Database ready: ${players.rows[0].count} players, ${games.rows[0].count} games`,
    );
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
