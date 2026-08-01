// Applies db/seed.sql over the DATABASE_URL connection (idempotent).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import pg from "pg";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

// Minimal .env loader — no dotenv dependency needed.
try {
  for (const line of readFileSync(path.join(root, ".env"), "utf8").split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)="?([^"]*)"?\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
} catch {
  /* no .env — rely on the environment */
}

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL not set (in .env or environment)");
  process.exit(1);
}

const sql = readFileSync(path.join(root, "db", "seed.sql"), "utf8");
const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  await client.query(sql);
  const counts = await client.query(
    `SELECT (SELECT count(*) FROM people)  AS people,
            (SELECT count(*) FROM artists) AS artists,
            (SELECT count(*) FROM programs) AS programs,
            (SELECT count(*) FROM bookings) AS bookings,
            (SELECT count(*) FROM tasks)   AS tasks,
            (SELECT count(*) FROM season_events) AS season_events`
  );
  console.log("Seed applied:", counts.rows[0]);
} finally {
  await client.end();
}
