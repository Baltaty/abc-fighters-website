import { migrate } from "drizzle-orm/node-postgres/migrator";
import { getDb } from "../lib/db";

async function main() {
  const db = getDb();
  await migrate(db, { migrationsFolder: "drizzle" });
  console.log("Migrations appliquées.");
  await db.$client.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
