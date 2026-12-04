// Applies db/ielts/*.sql to the database in DATABASE_URL. Safe to run more than once.
// Usage: DATABASE_URL="postgres://..." npm run ielts:migrate
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("Set DATABASE_URL first.");
  process.exit(1);
}

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "db", "ielts");
const sql = postgres(url, { max: 1, prepare: false });

try {
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    console.log(`Applying ${file}`);
    await sql.unsafe(readFileSync(path.join(dir, file), "utf8"));
  }
  console.log("Done.");
} finally {
  await sql.end();
}
