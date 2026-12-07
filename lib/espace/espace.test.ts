import { describe, it, expect } from "vitest";
import { setupTestDb } from "@/tests/setup-db";
import { creerInscription, inscriptionsDuCompte, creerPaiementMensualite, listeInscriptions, detailInscription } from "./inscriptions";
import { creerAbonne, abonneParToken } from "./abonnes";
import { confirmerPaiement, getPaiement } from "./paiements";
import { authentifierCompte, changerMotDePasse, EmailDejaUtilise } from "./comptes";

setupTestDb();

const joueur = {
  nomJoueur: "Awa Koné", dateNaissance: "2012-04-02", nationalite: "Ivoirienne", sexe: "Féminin", commune: "Cocody",
  etablissement: "Lycée X", ancienClub: null, niveau: "Débutant", tailleMaillot: "M", contact: "0700000000", email: "Parent@Exemple.ci",
  responsableNom: "Mariam Koné", responsableLien: "Mère", responsableTelephone: "0700000000",
  autorisationCompetition: true, autorisationMedicale: true, droitImage: false,
  categorie: "minimes" as const, seances: 2 as const,
};
const compte = { email: "Parent@Exemple.ci", nom: "Mariam Koné", telephone: "0700000000", motDePasse: "secret-123" };
const succes = (montant: number) => ({ statut: "reussi" as const, montant, devise: "XOF", canal: "mobile_money", payeLe: new Date("2026-12-07T10:00:00Z"), brut: {} });

describe("inscription ABC Academy", () => {
  it("crée le compte, l'inscription en attente et le premier paiement (inscription + 1er mois)", async () => {
    const r = await creerInscription({
      nouveauCompte: compte, joueur, maintenant: new Date("2026-12-07"),
      documents: [{ type: "identite", nomFichier: "id.jpg", contentType: "image/jpeg", contenu: Buffer.from("x") }],
    });
    expect(r.inscription.statut).toBe("en_attente_paiement");
    expect(r.paiement).toMatchObject({ objet: "academy_inscription", montant: 95_000, mois: "2026-12" });
    expect(await authentifierCompte("parent@exemple.ci", "secret-123")).not.toBeNull();
    expect((await detailInscription(r.inscription.id))?.documents).toHaveLength(1);

    const [avant] = await inscriptionsDuCompte(r.compteId);
    expect(avant.paiementInitial).toMatchObject({ montant: 95_000 });
  });

  it("refuse un second compte avec le même e-mail", async () => {
    await creerInscription({ nouveauCompte: compte, joueur, documents: [], maintenant: new Date("2026-12-07") });
    await expect(creerInscription({ nouveauCompte: { ...compte, email: "parent@exemple.ci" }, joueur, documents: [], maintenant: new Date("2026-12-07") }))
      .rejects.toBeInstanceOf(EmailDejaUtilise);
  });

  it("valide l'inscription au paiement, une seule fois, puis suit les mensualités", async () => {
    const r = await creerInscription({ nouveauCompte: compte, joueur, documents: [], maintenant: new Date("2026-12-07") });
    const c1 = await confirmerPaiement(r.paiement.reference, succes(95_000));
    expect(c1).toMatchObject({ ok: true, nouveau: true });
    const c2 = await confirmerPaiement(r.paiement.reference, succes(95_000));
    expect(c2).toMatchObject({ ok: true, nouveau: false });

    const [suivi] = await inscriptionsDuCompte(r.compteId);
    expect(suivi.statut).toBe("inscrit");
    expect(suivi.mensualite).toBe(45_000);
    expect(suivi.mois[0]).toEqual({ mois: "2026-12", paye: true });
    expect(suivi.mois.filter((m) => m.paye)).toHaveLength(1);

    await expect(creerPaiementMensualite(r.compteId, r.inscription.id, "2026-12")).rejects.toThrow(/déjà réglé/);
    const men = await creerPaiementMensualite(r.compteId, r.inscription.id, "2027-01");
    expect(men).toMatchObject({ montant: 45_000, mois: "2027-01", objet: "academy_mensualite" });
    await confirmerPaiement(men.reference, succes(45_000));
    expect((await inscriptionsDuCompte(r.compteId))[0].mois.filter((m) => m.paye).map((m) => m.mois)).toEqual(["2026-12", "2027-01"]);
    expect((await listeInscriptions({ statut: "inscrit" }))[0].moisPayes).toBe(2);
  });

  it("ne compte pas deux fois un mois payé deux fois", async () => {
    const r = await creerInscription({ nouveauCompte: compte, joueur, documents: [], maintenant: new Date("2026-12-07") });
    await confirmerPaiement(r.paiement.reference, succes(95_000));
    const a = await creerPaiementMensualite(r.compteId, r.inscription.id, "2027-02");
    const b = await creerPaiementMensualite(r.compteId, r.inscription.id, "2027-02");
    await confirmerPaiement(a.reference, succes(45_000));
    const cb = await confirmerPaiement(b.reference, succes(45_000));
    expect(cb.ok).toBe(true);
    expect((await getPaiement(b.reference))?.mois).toBeNull();
    expect((await getPaiement(b.reference))?.details).toMatchObject({ doublon: "2027-02" });
  });

  it("n'accepte pas un paiement d'un autre montant ni un paiement échoué", async () => {
    const r = await creerInscription({ nouveauCompte: compte, joueur, documents: [], maintenant: new Date("2026-12-07") });
    expect(await confirmerPaiement(r.paiement.reference, succes(100))).toMatchObject({ ok: false, raison: "montant" });
    expect(await confirmerPaiement(r.paiement.reference, { ...succes(95_000), devise: "NGN" })).toMatchObject({ ok: false, raison: "montant" });
    expect(await confirmerPaiement(r.paiement.reference, { ...succes(95_000), statut: "echoue" })).toMatchObject({ ok: false, raison: "non_paye" });
    expect((await getPaiement(r.paiement.reference))?.statut).toBe("echoue");
    expect((await inscriptionsDuCompte(r.compteId))[0].statut).toBe("en_attente_paiement");
    expect(await confirmerPaiement("INCONNU", succes(1))).toMatchObject({ ok: false, raison: "inconnu" });
  });

  it("n'autorise pas à payer pour l'inscription d'un autre compte", async () => {
    const a = await creerInscription({ nouveauCompte: compte, joueur, documents: [], maintenant: new Date("2026-12-07") });
    await confirmerPaiement(a.paiement.reference, succes(95_000));
    const b = await creerInscription({ nouveauCompte: { ...compte, email: "autre@exemple.ci" }, joueur, documents: [], maintenant: new Date("2026-12-07") });
    await expect(creerPaiementMensualite(b.compteId, a.inscription.id, "2027-01")).rejects.toThrow(/introuvable/);
  });

  it("change le mot de passe et invalide l'ancien", async () => {
    const r = await creerInscription({ nouveauCompte: compte, joueur, documents: [], maintenant: new Date("2026-12-07") });
    const maj = await changerMotDePasse(r.compteId, "nouveau-mdp");
    expect(maj.sessionVersion).toBe(1);
    expect(await authentifierCompte(compte.email, "secret-123")).toBeNull();
    expect(await authentifierCompte(compte.email, "nouveau-mdp")).not.toBeNull();
  });
});

describe("abonnements", () => {
  it("active l'abonné et lui attribue un numéro au paiement", async () => {
    const { abonne, paiement } = await creerAbonne({ pass: "or", prenom: "Yao", nom: "Kouassi", email: "Yao@Ex.ci", telephone: "07", tailleTshirt: null });
    expect(paiement.montant).toBe(1_000_000);
    expect(abonne.statut).toBe("en_attente_paiement");
    await confirmerPaiement(paiement.reference, succes(1_000_000));
    const a = await abonneParToken(abonne.carteToken);
    expect(a).toMatchObject({ statut: "actif", numero: `ABC-2627-${String(abonne.id).padStart(4, "0")}`, email: "yao@ex.ci" });
    expect(await abonneParToken("court")).toBeNull();
  });

  it("refuse un pass inconnu", async () => {
    await expect(creerAbonne({ pass: "diamant", prenom: "A", nom: "B", email: "a@b.ci", telephone: "07", tailleTshirt: null })).rejects.toThrow(/Pass inconnu/);
  });
});

describe("paiement en espèces (admin)", () => {
  it("valide l'inscription puis un mois, et refuse les doublons", async () => {
    const { confirmerPaiement: confirmer } = await import("./paiements");
    const { enregistrerEspeces } = await import("./inscriptions");
    const r = await creerInscription({ nouveauCompte: compte, joueur, documents: [], maintenant: new Date("2026-12-07") });
    await expect(enregistrerEspeces(r.inscription.id, "2027-01")).rejects.toThrow(/inscription/);
    const p = await enregistrerEspeces(r.inscription.id, "inscription");
    await confirmer(p.reference, { statut: "reussi", montant: p.montant, devise: "XOF", canal: "especes", brut: null });
    const m = await enregistrerEspeces(r.inscription.id, "2027-01");
    await confirmer(m.reference, { statut: "reussi", montant: m.montant, devise: "XOF", canal: "especes", brut: null });
    await expect(enregistrerEspeces(r.inscription.id, "2027-01")).rejects.toThrow(/déjà réglé/);
    expect((await inscriptionsDuCompte(r.compteId))[0].mois.filter((x) => x.paye).map((x) => x.mois)).toEqual(["2026-12", "2027-01"]);
  });
});
