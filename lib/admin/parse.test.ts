import { describe, it, expect } from "vitest";
import { parseActualite, parseMatch, parseJoueur, parsePartenaire, parseProduit, parseCategorie, toDateTimeLocal, parseId } from "./parse";

const fd = (o: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.append(k, v);
  return f;
};

describe("parseActualite", () => {
  it("lit un formulaire valide et nettoie le HTML", () => {
    const r = parseActualite(fd({
      titre: "  Victoire  ", date: "2026-04-25T17:00", categorieId: "3", imageUrl: "https://x/y.jpg",
      resume: "", contenu: '<p>ok</p><script>x</script>', publie: "on",
    }));
    expect(r).toEqual({
      ok: true,
      data: {
        titre: "Victoire", slug: undefined, date: new Date("2026-04-25T17:00:00Z"), categorieId: 3,
        imageUrl: "https://x/y.jpg", resume: null, contenu: "<p>ok</p>", publie: true,
      },
    });
  });
  it("traite une case décochée comme brouillon et une catégorie vide comme aucune", () => {
    const r = parseActualite(fd({ titre: "T", date: "2026-04-25T17:00", categorieId: "" }));
    expect(r.ok && r.data.publie).toBe(false);
    expect(r.ok && r.data.categorieId).toBeNull();
  });
  it("signale les champs obligatoires manquants", () => {
    const r = parseActualite(fd({ titre: " ", date: "" }));
    expect(r).toEqual({ ok: false, errors: { titre: "Le titre est obligatoire.", date: "La date est obligatoire." } });
  });
});

describe("parseMatch", () => {
  it("valide les liens et la paire diffusion", () => {
    const r = parseMatch(fd({
      competition: "Ligue", date: "2026-04-25T17:00", domicile: "ABC", exterieur: "ASA",
      lienBilletterie: "javascript:alert(1)", diffusionLabel: "NCI", diffusionUrl: "",
    }));
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors.lienBilletterie).toMatch(/lien valide/);
      expect(r.errors.diffusionUrl).toMatch(/lien de diffusion/);
    }
  });
  it("accepte un match minimal", () => {
    const r = parseMatch(fd({ competition: "Ligue", date: "2026-04-25T17:00", domicile: "ABC", exterieur: "ASA" }));
    expect(r.ok && r.data.lieu).toBeNull();
  });
});

describe("parseJoueur", () => {
  it("lit le numéro et refuse une équipe inconnue", () => {
    expect(parseJoueur(fd({ equipe: "masculine", nom: "Moussa Koné", numero: "12" }))).toMatchObject({ ok: true, data: { numero: 12 } });
    expect(parseJoueur(fd({ equipe: "mixte", nom: "X", numero: "" }))).toMatchObject({ ok: false, errors: { equipe: expect.any(String) } });
    expect(parseJoueur(fd({ equipe: "feminine", nom: "X", numero: "abc" }))).toMatchObject({ ok: false, errors: { numero: expect.any(String) } });
  });
});

describe("parsePartenaire / parseProduit / parseCategorie", () => {
  it("exige un logo pour un partenaire et accepte un lien relatif", () => {
    expect(parsePartenaire(fd({ nom: "Flexx", lien: "", logoUrl: "" }))).toMatchObject({ ok: false, errors: { logoUrl: expect.any(String) } });
    expect(parsePartenaire(fd({ nom: "Flexx", lien: "/partenaires", logoUrl: "/partners-abc/flexx.png" }))).toMatchObject({ ok: true });
  });
  it("découpe les tags d'un produit", () => {
    const r = parseProduit(fd({ titre: "Maillot", lien: "https://flexxnow.com", imageUrl: "/m.jpg", tags: "Tenues officielles, Maillots ,," }));
    expect(r.ok && r.data.tags).toEqual(["Tenues officielles", "Maillots"]);
  });
  it("exige un titre de catégorie", () => {
    expect(parseCategorie(fd({ titre: "" })).ok).toBe(false);
  });
});

describe("toDateTimeLocal", () => {
  it("formate une date pour un champ datetime-local (heure d'Abidjan = UTC)", () => {
    expect(toDateTimeLocal(new Date("2026-04-25T17:00:00Z"))).toBe("2026-04-25T17:00");
  });
});

describe("parseId", () => {
  it("accepte un identifiant positif et refuse le reste", () => {
    expect(parseId("12")).toBe(12);
    for (const bad of ["abc", "0", "-1", "1.5", "99999999999", ""]) expect(parseId(bad)).toBeNull();
  });
});

describe("bornes des nombres", () => {
  it("refuse un numéro hors des bornes d'un entier Postgres", () => {
    expect(parseJoueur(fd({ equipe: "masculine", nom: "X", numero: "99999999999" }))).toMatchObject({ ok: false, errors: { numero: expect.any(String) } });
  });
});
