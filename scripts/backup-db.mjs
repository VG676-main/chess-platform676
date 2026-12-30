import { mkdir } from "node:fs/promises";
import { spawn } from "node:child_process";
import path from "node:path";
import "dotenv/config";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const outDir = path.join(process.cwd(), "backups");
const outFile = path.join(outDir, `kaissa-${stamp}.sql`);
const dump = process.env.PG_DUMP || "pg_dump";

await mkdir(outDir, { recursive: true });

const child = spawn(dump, ["--no-owner", "--format=plain", `--file=${outFile}`, databaseUrl], {
  stdio: "inherit",
  shell: false,
});

child.on("exit", (code) => {
  if (code === 0) console.log(outFile);
  process.exit(code ?? 1);
});
