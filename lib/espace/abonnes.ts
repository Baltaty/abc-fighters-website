import { randomBytes } from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { abonnes, paiements } from "@/lib/db/schema";
import { ABONNEMENT_SAISON, passParId } from "@/lib/abonnements";
import { nouvelleReference } from "@/lib/paystack";

export type NouvelAbonne = { pass: string; prenom: string; nom: string; email: string; telephone: string; tailleTshirt: string | null };

export async function creerAbonne(input: NouvelAbonne) {
  const pass = passParId(input.pass);
  if (!pass) throw new Error("Pass inconnu.");
  return getDb().transaction(async (tx) => {
    const [abonne] = await tx
      .insert(abonnes)
      .values({ ...input, email: input.email.trim().toLowerCase(), saison: ABONNEMENT_SAISON, carteToken: randomBytes(18).toString("base64url") })
      .returning();
    const [paiement] = await tx
      .insert(paiements)
      .values({ reference: nouvelleReference("ABO"), objet: "abonnement", montant: pass.prix, email: abonne.email, abonneId: abonne.id })
      .returning();
    return { abonne, paiement };
  });
}

export async function abonneParToken(token: string) {
  if (!/^[A-Za-z0-9_-]{20,40}$/.test(token)) return null;
  const [row] = await getDb().select().from(abonnes).where(eq(abonnes.carteToken, token)).limit(1);
  return row ?? null;
}

export async function abonneParId(id: number) {
  const [row] = await getDb().select().from(abonnes).where(eq(abonnes.id, id)).limit(1);
  return row ?? null;
}

export async function listeAbonnes(filtres: { pass?: string; statut?: string } = {}) {
  const conds = [];
  if (filtres.pass) conds.push(eq(abonnes.pass, filtres.pass));
  if (filtres.statut === "actif" || filtres.statut === "en_attente_paiement" || filtres.statut === "annule") conds.push(eq(abonnes.statut, filtres.statut));
  return getDb().select().from(abonnes).where(conds.length ? and(...conds) : undefined).orderBy(desc(abonnes.createdAt));
}

export async function marquerGoodies(id: number, remis: boolean) {
  await getDb().update(abonnes).set({ goodiesRemis: remis }).where(eq(abonnes.id, id));
}

export async function paiementEnAttenteAbonne(abonneId: number) {
  const [row] = await getDb()
    .select()
    .from(paiements)
    .where(and(eq(paiements.abonneId, abonneId), eq(paiements.statut, "en_attente")))
    .orderBy(desc(paiements.createdAt))
    .limit(1);
  return row ?? null;
}
