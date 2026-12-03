import { describe, it, expect } from "vitest";
import {
  parseActualite, parseMatch, parseAdversaire, parseJoueur, parsePartenaire, parseProduit, parseCategorie, toDateTimeLocal, parseId,
  parseLegende, parseReseau, parseReglages,
} from "./parse";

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
        imageUrl: "https://x/y.jpg", imagePosition: null, resume: null, contenu: "<p>ok</p>", publie: true,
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

describe("cadrage des images", () => {
  const base = { titre: "T", date: "2026-04-25T17:00" };
  it("garde un point de cadrage valide, arrondi et borné", () => {
    expect(parseActualite(fd({ ...base, imagePosition: "30.4% 12%" }))).toMatchObject({ ok: true, data: { imagePosition: "30% 12%" } });
    expect(parseActualite(fd({ ...base, imagePosition: "140% 5%" }))).toMatchObject({ ok: true, data: { imagePosition: "100% 5%" } });
  });
  it("retombe sur le centre pour une valeur vide, centrée ou illisible", () => {
    for (const v of ["", "50% 50%", "top; color:red", "left"]) {
      expect(parseActualite(fd({ ...base, imagePosition: v }))).toMatchObject({ ok: true, data: { imagePosition: null } });
    }
  });
});

describe("parseMatch", () => {
  it("valide les liens et la paire diffusion", () => {
    const r = parseMatch(fd({
      competition: "Ligue", date: "2026-04-25T17:00", adversaireId: "3",
      lienBilletterie: "javascript:alert(1)", diffusionLabel: "NCI", diffusionUrl: "",
    }));
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors.lienBilletterie).toMatch(/lien valide/);
      expect(r.errors.diffusionUrl).toMatch(/lien de diffusion/);
    }
  });
  it("accepte un match minimal", () => {
    const r = parseMatch(fd({ competition: "Ligue", date: "2026-04-25T17:00", adversaireId: "3" }));
    expect(r.ok && r.data.lieu).toBeNull();
  });
  it("accepte un match sans date, avec son numéro de journée", () => {
    const r = parseMatch(fd({ competition: "Ligue", date: "", journee: "7", adversaireId: "3" }));
    expect(r).toMatchObject({ ok: true, data: { date: null, journee: 7 } });
  });
  it("compose le match à partir de l'équipe ABC, de l'adversaire et du terrain", () => {
    const r = parseMatch(fd({ competition: "Ligue", equipe: "feminine", adversaireId: "3", terrain: "exterieur" }));
    expect(r).toMatchObject({ ok: true, data: { equipe: "feminine", adversaireId: 3, abcDomicile: false } });
    const def = parseMatch(fd({ competition: "Ligue", adversaireId: "3" }));
    expect(def).toMatchObject({ ok: true, data: { equipe: "masculine", abcDomicile: true } });
  });
  it("exige un adversaire et une équipe ABC connue", () => {
    const r = parseMatch(fd({ competition: "Ligue", equipe: "cadets", adversaireId: "" }));
    expect(r).toMatchObject({ ok: false, errors: { equipe: expect.any(String), adversaireId: expect.any(String) } });
  });
  it("refuse une date illisible et une journée négative", () => {
    const r = parseMatch(fd({ competition: "Ligue", date: "demain", journee: "-1", adversaireId: "3" }));
    expect(r).toMatchObject({ ok: false, errors: { date: expect.any(String), journee: expect.any(String) } });
  });
});

describe("parseAdversaire", () => {
  it("exige un nom, le logo est facultatif", () => {
    expect(parseAdversaire(fd({ nom: "", logoUrl: "" }))).toMatchObject({ ok: false, errors: { nom: expect.any(String) } });
    expect(parseAdversaire(fd({ nom: " ASA ", logoUrl: "" }))).toEqual({ ok: true, data: { nom: "ASA", logoUrl: null } });
  });
});

describe("parseJoueur", () => {
  const S = { saison: "2025-2026" };
  it("lit le numéro et refuse une équipe inconnue", () => {
    expect(parseJoueur(fd({ ...S, equipe: "masculine", nom: "Moussa Koné", numero: "12" }))).toMatchObject({ ok: true, data: { numero: 12, saison: "2025-2026" } });
    expect(parseJoueur(fd({ ...S, equipe: "mixte", nom: "X", numero: "" }))).toMatchObject({ ok: false, errors: { equipe: expect.any(String) } });
    expect(parseJoueur(fd({ ...S, equipe: "feminine", nom: "X", numero: "abc" }))).toMatchObject({ ok: false, errors: { numero: expect.any(String) } });
  });
  it("accepte l'équipe Espoir et exige une saison valide", () => {
    expect(parseJoueur(fd({ ...S, equipe: "espoir", nom: "X" }))).toMatchObject({ ok: true, data: { equipe: "espoir" } });
    expect(parseJoueur(fd({ saison: "2025", equipe: "espoir", nom: "X" }))).toMatchObject({ ok: false, errors: { saison: expect.any(String) } });
  });
});

describe("parsePartenaire / parseProduit / parseCategorie", () => {
  it("exige un logo pour un partenaire et accepte un lien relatif", () => {
    expect(parsePartenaire(fd({ nom: "Flexx", lien: "", logoUrl: "" }))).toMatchObject({ ok: false, errors: { logoUrl: expect.any(String) } });
    expect(parsePartenaire(fd({ nom: "Flexx", lien: "/partenaires", logoUrl: "/partners-abc/flexx.png" }))).toMatchObject({ ok: true, data: { type: "partenaire" } });
  });
  it("lit le type équipementier et refuse un type inconnu", () => {
    expect(parsePartenaire(fd({ nom: "Flexx", type: "equipementier", logoUrl: "/f.png" }))).toMatchObject({ ok: true, data: { type: "equipementier" } });
    expect(parsePartenaire(fd({ nom: "Flexx", type: "sponsor", logoUrl: "/f.png" }))).toMatchObject({ ok: false, errors: { type: expect.any(String) } });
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

describe("parseLegende", () => {
  it("exige un nom et lit les champs facultatifs", () => {
    expect(parseLegende(fd({ nom: "" }))).toMatchObject({ ok: false, errors: { nom: expect.any(String) } });
    expect(parseLegende(fd({ nom: "Stéphane Konaté", periode: "1999-2012", titre: "", description: "Capitaine", photoUrl: "/p.png" }))).toEqual({
      ok: true,
      data: { nom: "Stéphane Konaté", periode: "1999-2012", titre: null, description: "Capitaine", photoUrl: "/p.png" },
    });
  });
});

describe("parseReseau", () => {
  it("exige un réseau connu et un lien http(s)", () => {
    expect(parseReseau(fd({ reseau: "youtube", url: "https://www.youtube.com/@abc" }))).toMatchObject({ ok: true });
    expect(parseReseau(fd({ reseau: "myspace", url: "https://x" }))).toMatchObject({ ok: false, errors: { reseau: expect.any(String) } });
    expect(parseReseau(fd({ reseau: "youtube", url: "/chemin" }))).toMatchObject({ ok: false, errors: { url: expect.any(String) } });
    expect(parseReseau(fd({ reseau: "youtube", url: "" }))).toMatchObject({ ok: false, errors: { url: expect.any(String) } });
  });
});

describe("parseReglages", () => {
  it("lit le logo, le média d'accueil, la saison et ABC Cares", () => {
    expect(parseReglages(fd({
      logoUrl: "/logo.png", heroMediaUrl: "https://x.public.blob.vercel-storage.com/v.mp4", heroMediaType: "video",
      saisonCourante: "2026-2027", abcCaresCategorieId: "4", abcCaresIntro: " Le club s'engage. ",
    }))).toEqual({
      ok: true,
      data: {
        logoUrl: "/logo.png", heroMediaUrl: "https://x.public.blob.vercel-storage.com/v.mp4", heroMediaType: "video",
        saisonCourante: "2026-2027", abcCaresCategorieId: 4, abcCaresIntro: "Le club s'engage.",
      },
    });
  });
  it("revient aux valeurs par défaut quand les médias sont vidés", () => {
    const r = parseReglages(fd({ logoUrl: "", heroMediaUrl: "", heroMediaType: "image", saisonCourante: "2025-2026", abcCaresCategorieId: "" }));
    expect(r).toMatchObject({ ok: true, data: { logoUrl: null, heroMediaUrl: null, abcCaresCategorieId: null } });
  });
  it("refuse une saison mal écrite et un type de média inconnu", () => {
    expect(parseReglages(fd({ saisonCourante: "2026", heroMediaType: "gif" }))).toMatchObject({
      ok: false, errors: { saisonCourante: expect.any(String), heroMediaType: expect.any(String) },
    });
  });
});
