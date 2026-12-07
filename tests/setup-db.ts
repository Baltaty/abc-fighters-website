import { beforeAll, beforeEach, afterAll } from "vitest";
import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { getDb } from "@/lib/db";

// Les tests d'intégration tournent sur une base dédiée, jamais sur celle de dev ou de prod.
export function setupTestDb() {
  beforeAll(async () => {
    await migrate(getDb(), { migrationsFolder: "drizzle" });
  });
  beforeEach(async () => {
    await getDb().execute(
      sql`TRUNCATE actualites, categories, matchs, pages_legales, joueurs, partenaires, produits, admin_users, login_failures, hall_of_fame, reseaux_sociaux, reglages, adversaires, paiements, academy_documents, academy_inscriptions, comptes, abonnes RESTART IDENTITY CASCADE`,
    );
  });
  afterAll(async () => {
    await getDb().$client.end();
  });
}
