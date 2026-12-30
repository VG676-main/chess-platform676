import "dotenv/config";
import { ensureDatabase } from "../src/server/migrate";
import { Client } from "pg";

async function main() {
  await ensureDatabase();
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const accounts = await client.query("SELECT COUNT(*)::int AS count FROM accounts");
    console.log(`Database ready: ${accounts.rows[0].count} accounts`);
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
