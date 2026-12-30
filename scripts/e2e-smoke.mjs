const base = process.env.APP_URL || "http://127.0.0.1:3000";

const pages = ["/", "/login", "/register", "/bots", "/puzzles", "/openings", "/learn", "/analysis", "/customize"];

for (const page of pages) {
  const response = await fetch(`${base}${page}`);
  if (!response.ok) {
    console.error(`${page} returned ${response.status}`);
    process.exit(1);
  }
}

const denied = await fetch(`${base}/api/matches/missing`);
if (denied.status !== 401) {
  console.error(`Unauthenticated match read returned ${denied.status}`);
  process.exit(1);
}

console.log(`Checked ${pages.length} pages and unauthenticated match access`);
