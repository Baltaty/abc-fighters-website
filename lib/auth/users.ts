import { asc, eq, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { adminUsers } from "@/lib/db/schema";
import { hashPassword, verifyPassword } from "./password";

export const MIN_PASSWORD_LENGTH = 10;

const publicColumns = {
  id: adminUsers.id,
  email: adminUsers.email,
  nom: adminUsers.nom,
  createdAt: adminUsers.createdAt,
};

export type PublicUser = { id: number; email: string; nom: string; createdAt: Date };

const normalizeEmail = (email: string) => email.trim().toLowerCase();

function assertPassword(password: string) {
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`);
  }
}

export async function listUsers(): Promise<PublicUser[]> {
  return getDb().select(publicColumns).from(adminUsers).orderBy(asc(adminUsers.nom));
}

// Identité + version de session, pour valider un cookie de session.
export async function getSessionUser(id: number): Promise<(PublicUser & { sessionVersion: number }) | null> {
  const [row] = await getDb()
    .select({ ...publicColumns, sessionVersion: adminUsers.sessionVersion })
    .from(adminUsers)
    .where(eq(adminUsers.id, id))
    .limit(1);
  return row ?? null;
}

export async function createUser(input: { email: string; nom: string; password: string }): Promise<PublicUser> {
  assertPassword(input.password);
  const email = normalizeEmail(input.email);
  const [existing] = await getDb().select({ id: adminUsers.id }).from(adminUsers).where(eq(adminUsers.email, email)).limit(1);
  if (existing) throw new Error("Cet e-mail est déjà utilisé.");
  const [row] = await getDb()
    .insert(adminUsers)
    .values({ email, nom: input.nom.trim(), passwordHash: await hashPassword(input.password) })
    .returning(publicColumns);
  return row;
}

export async function updatePassword(id: number, password: string) {
  assertPassword(password);
  const [row] = await getDb()
    .update(adminUsers)
    .set({ passwordHash: await hashPassword(password), sessionVersion: sql`${adminUsers.sessionVersion} + 1` })
    .where(eq(adminUsers.id, id))
    .returning({ sessionVersion: adminUsers.sessionVersion });
  return row?.sessionVersion;
}

export async function deleteUser(id: number) {
  await getDb().transaction(async (tx) => {
    // Verrou : deux suppressions simultanées ne peuvent pas vider la table.
    await tx.execute(sql`LOCK TABLE ${adminUsers} IN SHARE ROW EXCLUSIVE MODE`);
    const [{ n }] = await tx.select({ n: sql<number>`count(*)::int` }).from(adminUsers);
    if (n <= 1) throw new Error("Impossible de supprimer le dernier administrateur.");
    await tx.delete(adminUsers).where(eq(adminUsers.id, id));
  });
}

// Hash factice : un e-mail inconnu coûte le même temps de calcul qu'un e-mail connu,
// pour ne pas révéler par le temps de réponse quels comptes existent.
let dummyHash: Promise<string> | null = null;

export async function authenticate(email: string, password: string): Promise<(PublicUser & { sessionVersion: number }) | null> {
  const [row] = await getDb().select().from(adminUsers).where(eq(adminUsers.email, normalizeEmail(email))).limit(1);
  if (!row) {
    dummyHash ??= hashPassword("mot-de-passe-factice");
    await verifyPassword(password, await dummyHash);
    return null;
  }
  if (!(await verifyPassword(password, row.passwordHash))) return null;
  return { id: row.id, email: row.email, nom: row.nom, createdAt: row.createdAt, sessionVersion: row.sessionVersion };
}
