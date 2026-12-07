import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { academyDocuments, academyInscriptions, comptes, paiements, type AcademyInscription } from "@/lib/db/schema";
import { ACADEMY_SAISON, montantInscription, moisDeLaSaison, tarifs, type CategorieAcademy, type Seances } from "@/lib/academy";
import { nouvelleReference } from "@/lib/paystack";
import { creerCompte } from "./comptes";

export type DonneesJoueur = Omit<
  typeof academyInscriptions.$inferInsert,
  "id" | "compteId" | "saison" | "statut" | "createdAt" | "updatedAt" | "categorie" | "seances"
> & { categorie: CategorieAcademy; seances: Seances };

export type Document = { type: "identite" | "liberation"; nomFichier: string; contentType: string; contenu: Buffer };

export type NouveauCompte = { email: string; nom: string; telephone: string; motDePasse: string };

// Crée (si besoin) le compte, l'inscription en attente, ses documents et le premier paiement.
export async function creerInscription(o: { compteId?: number; nouveauCompte?: NouveauCompte; joueur: DonneesJoueur; documents: Document[]; maintenant?: Date }) {
  const maintenant = o.maintenant ?? new Date();
  const premierMois = moisDeLaSaison(maintenant)[0];
  if (!premierMois) throw new Error("Les inscriptions de la saison sont closes.");

  return getDb().transaction(async (tx) => {
    const compte = o.compteId ? { id: o.compteId } : o.nouveauCompte ? await creerCompte(o.nouveauCompte, tx) : null;
    if (!compte) throw new Error("Compte manquant.");
    const [inscription] = await tx
      .insert(academyInscriptions)
      .values({ ...o.joueur, compteId: compte.id, saison: ACADEMY_SAISON })
      .returning();
    if (o.documents.length) {
      await tx.insert(academyDocuments).values(o.documents.map((d) => ({ ...d, inscriptionId: inscription.id })));
    }
    const [paiement] = await tx
      .insert(paiements)
      .values({
        reference: nouvelleReference("ACA"),
        objet: "academy_inscription",
        montant: montantInscription(o.joueur.categorie, o.joueur.seances),
        email: o.joueur.email,
        inscriptionId: inscription.id,
        mois: premierMois,
      })
      .returning();
    return { compteId: compte.id, inscription, paiement };
  });
}

export type SuiviInscription = AcademyInscription & {
  mensualite: number;
  mois: { mois: string; paye: boolean }[];
  paiementInitial: { reference: string; montant: number } | null;
};

// Inscriptions d'un compte, avec l'état de chaque mois de la saison.
export async function inscriptionsDuCompte(compteId: number): Promise<SuiviInscription[]> {
  const db = getDb();
  const rows = await db.select().from(academyInscriptions).where(eq(academyInscriptions.compteId, compteId)).orderBy(asc(academyInscriptions.createdAt));
  if (!rows.length) return [];
  const pays = await db
    .select({ inscriptionId: paiements.inscriptionId, mois: paiements.mois, objet: paiements.objet, statut: paiements.statut, reference: paiements.reference, montant: paiements.montant })
    .from(paiements)
    .where(inArray(paiements.inscriptionId, rows.map((r) => r.id)))
    .orderBy(desc(paiements.createdAt));
  return rows.map((r) => {
    const sesPaiements = pays.filter((p) => p.inscriptionId === r.id);
    const moisPayes = new Set(sesPaiements.filter((p) => p.statut === "reussi" && p.mois).map((p) => p.mois));
    const initial = sesPaiements.find((p) => p.objet === "academy_inscription");
    return {
      ...r,
      mensualite: tarifs(r.categorie as CategorieAcademy, r.seances as Seances).mensualite,
      mois: moisDeLaSaison(r.createdAt).map((m) => ({ mois: m, paye: moisPayes.has(m) })),
      paiementInitial: r.statut === "en_attente_paiement" && initial ? { reference: initial.reference, montant: initial.montant } : null,
    };
  });
}

// Paiement d'une mensualité depuis l'espace : vérifie que l'inscription appartient au compte et que le mois est dû.
export async function creerPaiementMensualite(compteId: number, inscriptionId: number, mois: string) {
  const suivi = (await inscriptionsDuCompte(compteId)).find((i) => i.id === inscriptionId);
  if (!suivi || suivi.statut !== "inscrit") throw new Error("Inscription introuvable.");
  const m = suivi.mois.find((x) => x.mois === mois);
  if (!m) throw new Error("Ce mois ne fait pas partie de la saison.");
  if (m.paye) throw new Error("Ce mois est déjà réglé.");
  const [paiement] = await getDb()
    .insert(paiements)
    .values({ reference: nouvelleReference("MEN"), objet: "academy_mensualite", montant: suivi.mensualite, email: suivi.email, inscriptionId, mois })
    .returning();
  return paiement;
}

// Nouvelle tentative du premier paiement (Paystack refuse de réutiliser une référence).
export async function relancerPaiementInscription(compteId: number, inscriptionId: number) {
  const suivi = (await inscriptionsDuCompte(compteId)).find((i) => i.id === inscriptionId);
  if (!suivi?.paiementInitial) throw new Error("Aucun paiement en attente pour cette inscription.");
  const [paiement] = await getDb()
    .insert(paiements)
    .values({
      reference: nouvelleReference("ACA"),
      objet: "academy_inscription",
      montant: suivi.paiementInitial.montant,
      email: suivi.email,
      inscriptionId,
      mois: suivi.mois[0]?.mois ?? null,
    })
    .returning();
  return paiement;
}

// ——— Admin ———

export async function listeInscriptions(filtres: { categorie?: string; statut?: string } = {}) {
  const conds = [];
  if (filtres.categorie) conds.push(eq(academyInscriptions.categorie, filtres.categorie));
  if (filtres.statut === "inscrit" || filtres.statut === "en_attente_paiement" || filtres.statut === "annule") conds.push(eq(academyInscriptions.statut, filtres.statut));
  return getDb()
    .select({
      inscription: academyInscriptions,
      compteEmail: comptes.email,
      compteTelephone: comptes.telephone,
      compteNom: comptes.nom,
      moisPayes: sql<number>`(select count(*)::int from "paiements" p where p."inscription_id" = "academy_inscriptions"."id" and p."statut" = 'reussi' and p."mois" is not null)`,
    })
    .from(academyInscriptions)
    .innerJoin(comptes, eq(comptes.id, academyInscriptions.compteId))
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(desc(academyInscriptions.createdAt));
}

export async function detailInscription(id: number) {
  const db = getDb();
  const [row] = await db
    .select({ inscription: academyInscriptions, compte: { id: comptes.id, email: comptes.email, nom: comptes.nom, telephone: comptes.telephone } })
    .from(academyInscriptions)
    .innerJoin(comptes, eq(comptes.id, academyInscriptions.compteId))
    .where(eq(academyInscriptions.id, id))
    .limit(1);
  if (!row) return null;
  const docs = await db
    .select({ id: academyDocuments.id, type: academyDocuments.type, nomFichier: academyDocuments.nomFichier, contentType: academyDocuments.contentType })
    .from(academyDocuments)
    .where(eq(academyDocuments.inscriptionId, id));
  const pays = await db.select().from(paiements).where(eq(paiements.inscriptionId, id)).orderBy(desc(paiements.createdAt));
  return { ...row, documents: docs, paiements: pays };
}

export async function documentInscription(id: number) {
  const [row] = await getDb().select().from(academyDocuments).where(eq(academyDocuments.id, id)).limit(1);
  return row ?? null;
}

// Paiement reçu en espèces au club, saisi depuis l'admin : même circuit qu'un paiement en ligne.
export async function enregistrerEspeces(inscriptionId: number, quoi: "inscription" | string) {
  const d = await detailInscription(inscriptionId);
  if (!d) throw new Error("Inscription introuvable.");
  const i = d.inscription;
  const suivi = (await inscriptionsDuCompte(i.compteId)).find((x) => x.id === inscriptionId)!;
  let valeurs: typeof paiements.$inferInsert;
  if (quoi === "inscription") {
    if (i.statut !== "en_attente_paiement") throw new Error("L'inscription est déjà réglée.");
    valeurs = {
      reference: nouvelleReference("ESP"), objet: "academy_inscription", montant: montantInscription(i.categorie as CategorieAcademy, i.seances as Seances),
      email: i.email, inscriptionId, mois: suivi.mois[0]?.mois ?? null,
    };
  } else {
    if (i.statut !== "inscrit") throw new Error("Réglez d'abord l'inscription.");
    const m = suivi.mois.find((x) => x.mois === quoi);
    if (!m || m.paye) throw new Error("Ce mois est déjà réglé ou hors saison.");
    valeurs = { reference: nouvelleReference("ESP"), objet: "academy_mensualite", montant: suivi.mensualite, email: i.email, inscriptionId, mois: quoi };
  }
  const [p] = await getDb().insert(paiements).values(valeurs).returning();
  return p;
}
