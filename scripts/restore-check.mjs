import { readdir } from "node:fs/promises";
import { spawn } from "node:child_process";
import path from "node:path";
import pg from "pg";
import "dotenv/config";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const backupDir = path.join(process.cwd(), "backups");
const files = (await readdir(backupDir)).filter((name) => name.endsWith(".sql")).sort();
const latest = files.at(-1);
if (!latest) {
  console.error("No backup file in backups/");
  process.exit(1);
}

const source = new URL(databaseUrl);
const adminUrl = new URL(databaseUrl);
adminUrl.pathname = "/postgres";
const restoreName = "kaissa_restore_check";
const restoreUrl = new URL(databaseUrl);
restoreUrl.pathname = `/${restoreName}`;

const admin = new pg.Client({ connectionString: adminUrl.toString() });
await admin.connect();
await admin.query(`DROP DATABASE IF EXISTS ${restoreName}`);
await admin.query(`CREATE DATABASE ${restoreName}`);
await admin.end();

const psql = process.env.PSQL || "psql";
const dumpFile = path.join(backupDir, latest);

await new Promise((resolve, reject) => {
  const child = spawn(psql, ["-d", restoreUrl.toString(), "-v", "ON_ERROR_STOP=1", "-f", dumpFile], { stdio: "inherit" });
  child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`psql exited ${code}`))));
});

const live = new pg.Client({ connectionString: databaseUrl });
const restored = new pg.Client({ connectionString: restoreUrl.toString() });
await live.connect();
await restored.connect();
const liveCount = await live.query("SELECT count(*)::int AS n FROM accounts");
const restoredCount = await restored.query("SELECT count(*)::int AS n FROM accounts");
await live.end();
await restored.end();

if (liveCount.rows[0].n !== restoredCount.rows[0].n) {
  console.error(`Account count mismatch: live ${liveCount.rows[0].n}, restored ${restoredCount.rows[0].n}`);
  process.exit(1);
}

const cleanup = new pg.Client({ connectionString: adminUrl.toString() });
await cleanup.connect();
await cleanup.query(`DROP DATABASE IF EXISTS ${restoreName}`);
await cleanup.end();

console.log(`Restored ${latest} into ${restoreName}: ${restoredCount.rows[0].n} accounts`);
console.log(`Source database ${source.pathname.slice(1)} was left unchanged`);
console.log(`Temporary database ${restoreName} was removed after the check`);
