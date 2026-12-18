import { getDb } from "../src/lib/db/client";

function main() {
  const db = getDb();
  const tables = db
    .prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name`)
    .all() as { name: string }[];
  console.log(`Migration complete. Active tables (${tables.length}):`);
  console.log(tables.map((t) => ` - ${t.name}`).join("\n"));
}

main();
