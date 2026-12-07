import { and, eq, isNotNull } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { abonnes, academyInscriptions, paiements, type Paiement } from "@/lib/db/schema";
import { DEVISE, type TransactionPaystack } from "@/lib/paystack";
import { numeroMembre } from "@/lib/abonnements";

export async function getPaiement(reference: string) {
  const [row] = await getDb().select().from(paiements).where(eq(paiements.reference, reference)).limit(1);
  return row ?? null;
}

export type Confirmation =
  | { ok: true; paiement: Paiement; nouveau: boolean }
  | { ok: false; raison: "inconnu" | "non_paye" | "montant"; paiement?: Paiement };

// Enregistre le résultat d'un paiement. Idempotent : Paystack peut prévenir deux fois
// (retour du navigateur et notification serveur), l'effet n'est appliqué qu'une fois.
export async function confirmerPaiement(reference: string, tx: Pick<TransactionPaystack, "statut" | "montant" | "devise" | "canal" | "payeLe" | "brut">): Promise<Confirmation> {
  return getDb().transaction(async (t) => {
    const [p] = await t.select().from(paiements).where(eq(paiements.reference, reference)).for("update").limit(1);
    if (!p) return { ok: false, raison: "inconnu" };
    if (p.statut === "reussi") return { ok: true, paiement: p, nouveau: false };

    if (tx.statut !== "reussi") {
      if (tx.statut === "echoue") await t.update(paiements).set({ statut: "echoue", details: tx.brut ?? null }).where(eq(paiements.id, p.id));
      return { ok: false, raison: "non_paye", paiement: p };
    }
    if (tx.montant !== p.montant || tx.devise !== DEVISE) {
      console.error(`Paiement ${reference} : montant reçu ${tx.montant} ${tx.devise}, attendu ${p.montant} ${DEVISE}`);
      await t.update(paiements).set({ details: { anomalie: "montant", recu: tx.montant, devise: tx.devise } }).where(eq(paiements.id, p.id));
      return { ok: false, raison: "montant", paiement: p };
    }

    // Un mois déjà réglé par un autre paiement : on garde l'argent tracé, sans compter le mois deux fois.
    let mois = p.mois;
    let details: unknown = tx.brut ?? null;
    if (mois && p.inscriptionId) {
      const [dejaPaye] = await t
        .select({ id: paiements.id })
        .from(paiements)
        .where(and(eq(paiements.inscriptionId, p.inscriptionId), eq(paiements.mois, mois), eq(paiements.statut, "reussi"), isNotNull(paiements.mois)))
        .limit(1);
      if (dejaPaye) {
        details = { doublon: mois, paystack: tx.brut ?? null };
        mois = null;
      }
    }

    const [maj] = await t
      .update(paiements)
      .set({ statut: "reussi", mois, canal: tx.canal ?? null, details, payeLe: tx.payeLe ?? new Date() })
      .where(eq(paiements.id, p.id))
      .returning();

    if (p.objet === "academy_inscription" && p.inscriptionId) {
      await t.update(academyInscriptions).set({ statut: "inscrit" }).where(eq(academyInscriptions.id, p.inscriptionId));
    }
    if (p.objet === "abonnement" && p.abonneId) {
      await t
        .update(abonnes)
        .set({ statut: "actif", numero: numeroMembre(p.abonneId), payeLe: maj.payeLe })
        .where(eq(abonnes.id, p.abonneId));
    }
    return { ok: true, paiement: maj, nouveau: true };
  });
}
