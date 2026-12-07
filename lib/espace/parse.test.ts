import { describe, it, expect } from "vitest";
import { lireInscription, lireAbonnement, ageLe } from "./parse";

const fd = (o: Record<string, string | File>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.append(k, v);
  return f;
};

const base = {
  nomJoueur: "Awa Koné", dateNaissance: "2012-04-02", nationalite: "Ivoirienne", sexe: "Féminin", commune: "Cocody",
  etablissement: "Lycée X", niveau: "Débutant", tailleMaillot: "M", contact: "0700000000", email: "Parent@Ex.ci",
  responsableNom: "Mariam Koné", responsableLien: "Mère", responsableTelephone: "0711111111",
  autorisationCompetition: "oui", autorisationMedicale: "oui", droitImage: "non", seances: "2",
};
const jour = new Date("2026-12-07");

describe("lireInscription", () => {
  it("lit une inscription complète et crée le compte au nom du responsable", () => {
    const r = lireInscription(fd({ ...base, motDePasse: "secret-123", motDePasse2: "secret-123" }), true, jour);
    expect(r).toMatchObject({
      ok: true,
      data: {
        joueur: { categorie: "cadets", seances: 2, email: "parent@ex.ci", droitImage: false, autorisationCompetition: true, ancienClub: null },
        compte: { email: "parent@ex.ci", nom: "Mariam Koné", telephone: "0711111111" },
        fichiers: { identite: null, liberation: null },
      },
    });
  });

  it("exige le responsable légal pour un mineur, pas pour un majeur", () => {
    const sans = { ...base, responsableNom: "", responsableLien: "", responsableTelephone: "" };
    expect(lireInscription(fd(sans), false, jour)).toMatchObject({ ok: false, errors: { responsableNom: expect.any(String) } });
    const majeur = lireInscription(fd({ ...sans, dateNaissance: "2007-01-01" }), false, jour);
    expect(majeur).toMatchObject({ ok: true, data: { joueur: { categorie: "espoirs", seances: 1 } } });
  });

  it("refuse un âge hors Academy, des mots de passe différents et les réponses manquantes", () => {
    const r = lireInscription(fd({ ...base, dateNaissance: "2022-01-01", droitImage: "", motDePasse: "secret-123", motDePasse2: "autre-123" }), true, jour);
    expect(r).toMatchObject({ ok: false, errors: { dateNaissance: expect.any(String), droitImage: expect.any(String), motDePasse2: expect.any(String) } });
    expect(lireInscription(fd({ ...base, sexe: "Autre", tailleMaillot: "XXS" }), false, jour)).toMatchObject({
      ok: false, errors: { sexe: expect.any(String), tailleMaillot: expect.any(String) },
    });
  });

  it("contrôle le format et le poids des documents", () => {
    const exe = new File(["x"], "virus.exe", { type: "application/x-msdownload" });
    const gros = new File([new Uint8Array(5 * 1024 * 1024)], "id.pdf", { type: "application/pdf" });
    const ok = new File(["x"], "id.jpg", { type: "image/jpeg" });
    expect(lireInscription(fd({ ...base, pieceIdentite: exe, lettreLiberation: gros }), false, jour)).toMatchObject({
      ok: false, errors: { pieceIdentite: expect.any(String), lettreLiberation: expect.any(String) },
    });
    const r = lireInscription(fd({ ...base, pieceIdentite: ok }), false, jour);
    expect(r.ok && r.data.fichiers.identite?.name).toBe("id.jpg");
  });

  it("calcule l'âge au jour près", () => {
    expect(ageLe("2008-12-08", jour)).toBe(17);
    expect(ageLe("2008-12-07", jour)).toBe(18);
  });
});

describe("lireAbonnement", () => {
  it("valide le pass et les coordonnées", () => {
    expect(lireAbonnement(fd({ pass: "or", prenom: "Yao", nom: "K", email: "Y@ex.ci", telephone: "07", tailleTshirt: "" })))
      .toEqual({ ok: true, data: { pass: "or", prenom: "Yao", nom: "K", email: "y@ex.ci", telephone: "07", tailleTshirt: null } });
    expect(lireAbonnement(fd({ pass: "diamant", prenom: "", nom: "K", email: "pas-un-mail", telephone: "07" }))).toMatchObject({
      ok: false, errors: { pass: expect.any(String), prenom: expect.any(String), email: expect.any(String) },
    });
  });
});
