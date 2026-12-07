import { eq, sql } from "drizzle-orm";
import { getDb, type Db } from "@/lib/db";
import { comptes, type Compte } from "@/lib/db/schema";
import { hashPassword, verifyPassword } from "@/lib/auth/password";

// Comptes de l'espace famille (ABC Academy) : distincts des comptes de l'admin.
import { MIN_MDP } from "./constantes";

export { MIN_MDP };
export const normaliserEmail = (email: string) => email.trim().toLowerCase();

type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

export class EmailDejaUtilise extends Error {
  constructor() {
    super("Un compte existe déjà avec cet e-mail. Connectez-vous pour inscrire un autre enfant.");
  }
}

export async function creerCompte(
  input: { email: string; nom: string; telephone: string; motDePasse: string },
  tx: Tx | Db = getDb(),
): Promise<Compte> {
  if (input.motDePasse.length < MIN_MDP) throw new Error(`Le mot de passe doit contenir au moins ${MIN_MDP} caractères.`);
  const email = normaliserEmail(input.email);
  const [existant] = await tx.select({ id: comptes.id }).from(comptes).where(eq(comptes.email, email)).limit(1);
  if (existant) throw new EmailDejaUtilise();
  const [row] = await tx
    .insert(comptes)
    .values({ email, nom: input.nom, telephone: input.telephone, passwordHash: await hashPassword(input.motDePasse) })
    .returning();
  return row;
}

export async function getCompte(id: number) {
  const [row] = await getDb().select().from(comptes).where(eq(comptes.id, id)).limit(1);
  return row ?? null;
}

export async function getCompteParEmail(email: string) {
  const [row] = await getDb().select().from(comptes).where(eq(comptes.email, normaliserEmail(email))).limit(1);
  return row ?? null;
}

let hashFactice: Promise<string> | null = null;

export async function authentifierCompte(email: string, motDePasse: string): Promise<Compte | null> {
  const row = await getCompteParEmail(email);
  if (!row) {
    // Même coût de calcul qu'un compte existant : ne révèle pas quels e-mails sont inscrits.
    hashFactice ??= hashPassword("mot-de-passe-factice");
    await verifyPassword(motDePasse, await hashFactice);
    return null;
  }
  return (await verifyPassword(motDePasse, row.passwordHash)) ? row : null;
}

// Change le mot de passe et invalide les sessions et liens de réinitialisation existants.
export async function changerMotDePasse(id: number, motDePasse: string) {
  if (motDePasse.length < MIN_MDP) throw new Error(`Le mot de passe doit contenir au moins ${MIN_MDP} caractères.`);
  const [row] = await getDb()
    .update(comptes)
    .set({ passwordHash: await hashPassword(motDePasse), sessionVersion: sql`${comptes.sessionVersion} + 1` })
    .where(eq(comptes.id, id))
    .returning();
  return row;
}
