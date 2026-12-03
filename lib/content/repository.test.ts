import { describe, it, expect } from "vitest";
import { setupTestDb } from "@/tests/setup-db";
import * as repo from "./repository";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { matchs } from "@/lib/db/schema";

setupTestDb();

const d = (iso: string) => new Date(iso);

describe("actualités", () => {
  it("liste les actualités publiées, de la plus récente à la plus ancienne, avec le nom de la catégorie", async () => {
    const cat = await repo.saveCategorie({ titre: "News" });
    await repo.saveActualite({ titre: "Ancienne", date: d("2026-01-01"), categorieId: cat.id });
    await repo.saveActualite({ titre: "Récente", date: d("2026-03-01") });
    await repo.saveActualite({ titre: "Brouillon", date: d("2026-04-01"), publie: false });

    const list = await repo.getActualites();
    expect(list.map((a) => a.titre)).toEqual(["Récente", "Ancienne"]);
    expect(list[1].categorie).toBe("News");
    expect(list[0].categorie).toBeNull();
  });

  it("limite le nombre d'actualités", async () => {
    for (let i = 1; i <= 4; i++) await repo.saveActualite({ titre: `A${i}`, date: d(`2026-0${i}-01`) });
    expect((await repo.getActualites({ limit: 3 })).map((a) => a.titre)).toEqual(["A4", "A3", "A2"]);
  });

  it("génère un slug unique à partir du titre", async () => {
    const a = await repo.saveActualite({ titre: "Victoire à Treichville", date: d("2026-01-01") });
    const b = await repo.saveActualite({ titre: "Victoire à Treichville", date: d("2026-01-02") });
    expect(a.slug).toBe("victoire-a-treichville");
    expect(b.slug).toBe("victoire-a-treichville-2");
  });

  it("garde le slug d'une actualité quand on la modifie sans changer le slug", async () => {
    const a = await repo.saveActualite({ titre: "Titre", date: d("2026-01-01") });
    const updated = await repo.saveActualite({ id: a.id, titre: "Titre modifié", date: a.date, slug: a.slug });
    expect(updated.slug).toBe("titre");
    expect(updated.titre).toBe("Titre modifié");
  });

  it("retrouve une actualité publiée par son slug, jamais un brouillon", async () => {
    await repo.saveActualite({ titre: "Visible", date: d("2026-01-01"), contenu: "<p>x</p>" });
    await repo.saveActualite({ titre: "Cachée", date: d("2026-01-01"), publie: false });
    expect((await repo.getActualiteBySlug("visible"))?.contenu).toBe("<p>x</p>");
    expect(await repo.getActualiteBySlug("cachee")).toBeNull();
    expect(await repo.getActualiteBySlug("inexistante")).toBeNull();
  });

  it("propose des articles liés sans l'article courant", async () => {
    for (let i = 1; i <= 5; i++) await repo.saveActualite({ titre: `A${i}`, date: d(`2026-0${i}-01`) });
    const related = await repo.getActualites({ excludeSlug: "a5", limit: 3 });
    expect(related.map((a) => a.titre)).toEqual(["A4", "A3", "A2"]);
  });

  it("conserve les actualités quand on supprime leur catégorie", async () => {
    const cat = await repo.saveCategorie({ titre: "Presse" });
    await repo.saveActualite({ titre: "Article", date: d("2026-01-01"), categorieId: cat.id });
    await repo.deleteCategorie(cat.id);
    const [a] = await repo.getActualites();
    expect(a.titre).toBe("Article");
    expect(a.categorie).toBeNull();
  });

  it("l'admin voit aussi les brouillons", async () => {
    await repo.saveActualite({ titre: "Brouillon", date: d("2026-01-01"), publie: false });
    expect(await repo.getActualites({ includeDrafts: true })).toHaveLength(1);
  });
});

describe("matchs", () => {
  it("place les matchs sans date après les autres, par journée", async () => {
    await repo.saveMatch({ competition: "Ligue", date: null, journee: 12, domicile: "ABC", exterieur: "J12" });
    await repo.saveMatch({ competition: "Ligue", date: null, journee: 3, domicile: "ABC", exterieur: "J3" });
    await repo.saveMatch({ competition: "Ligue", date: d("2026-05-01"), journee: 1, domicile: "ABC", exterieur: "J1" });
    const list = await repo.getMatchs();
    expect(list.map((m) => m.exterieur)).toEqual(["J1", "J3", "J12"]);
    expect(list[1]).toMatchObject({ date: null, journee: 3 });
    expect((await repo.getCounts()).matchsAVenir).toBe(2);
  });

  it("trie par date croissante et regroupe la diffusion", async () => {
    await repo.saveMatch({ competition: "Ligue", date: d("2026-05-02"), domicile: "ABC", exterieur: "B" });
    await repo.saveMatch({
      competition: "Ligue", date: d("2026-05-01"), domicile: "ABC", exterieur: "A",
      diffusionLabel: "NCI", diffusionUrl: "https://nci.ci",
    });
    const list = await repo.getMatchs();
    expect(list.map((m) => m.exterieur)).toEqual(["A", "B"]);
    expect(list[0].lienDiffusion).toEqual({ label: "NCI", href: "https://nci.ci" });
    expect(list[1].lienDiffusion).toBeUndefined();
  });
});

describe("équipes adverses", () => {
  it("compose le match à partir de l'équipe ABC et de l'adversaire, à domicile ou à l'extérieur", async () => {
    const asa = await repo.saveAdversaire({ nom: "ASA", logoUrl: "/asa.png" });
    const home = await repo.saveMatch({ competition: "Ligue", date: null, equipe: "masculine", adversaireId: asa.id, abcDomicile: true });
    expect(home).toMatchObject({ domicile: "ABC", logoDomicileUrl: null, exterieur: "ASA", logoExterieurUrl: "/asa.png" });
    const away = await repo.saveMatch({ competition: "Ligue", date: null, equipe: "feminine", adversaireId: asa.id, abcDomicile: false });
    expect(away).toMatchObject({ domicile: "ASA", logoDomicileUrl: "/asa.png", exterieur: "ABC Dames", logoExterieurUrl: null });
    expect((await repo.getAdversaires())[0].nbMatchs).toBe(2);
  });

  it("répercute le nouveau nom et le nouveau logo sur les matchs existants", async () => {
    const asa = await repo.saveAdversaire({ nom: "ASA", logoUrl: "/asa.png" });
    await repo.saveMatch({ competition: "Ligue", date: null, equipe: "masculine", adversaireId: asa.id, abcDomicile: true });
    await repo.saveMatch({ competition: "Ligue", date: null, equipe: "espoir", adversaireId: asa.id, abcDomicile: false });
    await repo.saveMatch({ competition: "Ligue", date: null, domicile: "ABC", exterieur: "Autre" });
    await repo.saveAdversaire({ id: asa.id, nom: "ASA Abidjan", logoUrl: "/asa-2.png" });
    const list = await repo.getMatchsAdmin();
    expect(list.map((m) => [m.domicile, m.logoDomicileUrl, m.exterieur, m.logoExterieurUrl])).toEqual(
      expect.arrayContaining([
        ["ABC", null, "ASA Abidjan", "/asa-2.png"],
        ["ASA Abidjan", "/asa-2.png", "ABC Espoirs", null],
        ["ABC", null, "Autre", null],
      ]),
    );
  });

  it("garde les matchs quand on supprime l'équipe adverse", async () => {
    const asa = await repo.saveAdversaire({ nom: "ASA" });
    const m = await repo.saveMatch({ competition: "Ligue", date: null, equipe: "masculine", adversaireId: asa.id, abcDomicile: true });
    expect(m.logoExterieurUrl).toBe("/ballon-adversaire.svg");
    await repo.deleteAdversaire(asa.id);
    expect(await repo.getMatchById(m.id)).toMatchObject({ exterieur: "ASA", adversaireId: null });
  });

  it("affiche le ballon pour un adversaire sans logo, même sur un match enregistré sans", async () => {
    const soa = await repo.saveAdversaire({ nom: "SOA" });
    const m = await repo.saveMatch({ competition: "Ligue", date: null, equipe: "feminine", adversaireId: soa.id, abcDomicile: false });
    await getDb().update(matchs).set({ logoDomicileUrl: null }).where(eq(matchs.id, m.id));
    const [pub] = await repo.getMatchs();
    expect(pub).toMatchObject({ domicile: "SOA", logoDomicileUrl: "/ballon-adversaire.svg", logoExterieurUrl: undefined });
  });

  it("refuse deux équipes adverses du même nom", async () => {
    await repo.saveAdversaire({ nom: "ASA" });
    await expect(repo.saveAdversaire({ nom: "ASA" })).rejects.toThrow();
  });
});

describe("pages légales", () => {
  it("crée puis met à jour une page par type", async () => {
    await repo.savePageLegale("mentions-legales", "<p>v1</p>");
    await repo.savePageLegale("mentions-legales", "<p>v2</p>");
    expect((await repo.getPageLegale("mentions-legales"))?.contenu).toBe("<p>v2</p>");
    expect(await repo.getPageLegale("confidentialite")).toBeNull();
  });
});

describe("effectifs, partenaires, produits", () => {
  const S = "2025-2026";

  it("filtre les joueurs par équipe et par saison, et respecte l'ordre", async () => {
    await repo.saveJoueur({ equipe: "masculine", saison: S, nom: "B", numero: 2, ordre: 2 });
    await repo.saveJoueur({ equipe: "masculine", saison: S, nom: "A", numero: 1, ordre: 1 });
    await repo.saveJoueur({ equipe: "masculine", saison: "2024-2025", nom: "Ancien", ordre: 1 });
    await repo.saveJoueur({ equipe: "feminine", saison: S, nom: "F", numero: 9, ordre: 1 });
    await repo.saveJoueur({ equipe: "espoir", saison: S, nom: "E", ordre: 1 });
    expect((await repo.getJoueurs("masculine", S)).map((j) => j.nom)).toEqual(["A", "B"]);
    expect((await repo.getJoueurs("masculine", "2024-2025")).map((j) => j.nom)).toEqual(["Ancien"]);
    expect((await repo.getJoueurs("feminine", S)).map((j) => j.nom)).toEqual(["F"]);
    expect((await repo.getJoueurs("espoir", S)).map((j) => j.nom)).toEqual(["E"]);
  });

  it("numérote un nouveau joueur à la suite de son équipe et de sa saison", async () => {
    await repo.saveJoueur({ equipe: "masculine", saison: "2024-2025", nom: "Ancien", ordre: 7 });
    const j = await repo.saveJoueur({ equipe: "masculine", saison: S, nom: "Nouveau" });
    expect(j.ordre).toBe(1);
  });

  it("liste les saisons d'une équipe, saison courante comprise", async () => {
    await repo.saveJoueur({ equipe: "masculine", saison: "2023-2024", nom: "A" });
    await repo.saveJoueur({ equipe: "masculine", saison: S, nom: "B" });
    await repo.saveJoueur({ equipe: "feminine", saison: "2022-2023", nom: "C" });
    expect(await repo.getSaisons("masculine")).toEqual([S, "2023-2024"]);
    await repo.saveReglages({ saisonCourante: "2026-2027" });
    expect(await repo.getSaisons("masculine")).toEqual(["2026-2027", S, "2023-2024"]);
  });

  it("reprend l'effectif d'une saison dans une autre sans créer de doublon", async () => {
    await repo.saveJoueur({ equipe: "masculine", saison: S, nom: "A", numero: 4, poste: "Meneur", photoUrl: "/a.png", ordre: 1 });
    await repo.saveJoueur({ equipe: "masculine", saison: S, nom: "B", ordre: 2 });
    await repo.saveJoueur({ equipe: "feminine", saison: S, nom: "F", ordre: 1 });
    await repo.saveJoueur({ equipe: "masculine", saison: "2026-2027", nom: "B", ordre: 1 });

    expect(await repo.copierEffectif("masculine", S, "2026-2027")).toBe(1);
    const next = await repo.getJoueurs("masculine", "2026-2027");
    expect(next.map((j) => j.nom)).toEqual(["B", "A"]);
    expect(next[1]).toMatchObject({ numero: 4, poste: "Meneur", photoUrl: "/a.png", ordre: 2 });
    expect(await repo.getJoueurs("masculine", S)).toHaveLength(2);
  });

  it("ne compte au tableau de bord que l'effectif de la saison en cours", async () => {
    await repo.saveJoueur({ equipe: "masculine", saison: "2024-2025", nom: "Ancien" });
    await repo.saveJoueur({ equipe: "masculine", saison: S, nom: "Actuel" });
    expect((await repo.getCounts()).joueurs).toBe(1);
  });

  it("place un nouvel élément sans ordre explicite en dernier", async () => {
    await repo.savePartenaire({ nom: "P1", logoUrl: "/a.png", ordre: 5 });
    await repo.savePartenaire({ nom: "P2", logoUrl: "/b.png" });
    expect((await repo.getPartenaires()).map((p) => p.nom)).toEqual(["P1", "P2"]);
  });

  it("sépare les équipementiers des partenaires", async () => {
    await repo.savePartenaire({ nom: "Orange", logoUrl: "/o.png" });
    await repo.savePartenaire({ nom: "Flexx", logoUrl: "/f.png", type: "equipementier" });
    expect((await repo.getPartenaires("partenaire")).map((p) => p.nom)).toEqual(["Orange"]);
    expect((await repo.getPartenaires("equipementier")).map((p) => p.nom)).toEqual(["Flexx"]);
    expect(await repo.getPartenaires()).toHaveLength(2);
  });

  it("réordonne une liste", async () => {
    const a = await repo.saveProduit({ titre: "A", lien: "https://x", imageUrl: "/a.jpg" });
    const b = await repo.saveProduit({ titre: "B", lien: "https://x", imageUrl: "/b.jpg" });
    await repo.reorder("produit", [b.id, a.id]);
    expect((await repo.getProduits()).map((p) => p.titre)).toEqual(["B", "A"]);
  });

  it("supprime un élément", async () => {
    const p = await repo.saveProduit({ titre: "A", lien: "https://x", imageUrl: "/a.jpg", tags: ["Maillots"] });
    expect((await repo.getProduits())[0].tags).toEqual(["Maillots"]);
    await repo.deleteProduit(p.id);
    expect(await repo.getProduits()).toEqual([]);
  });
});

describe("hall of fame et réseaux sociaux", () => {
  it("gère les légendes du club dans l'ordre choisi", async () => {
    const a = await repo.saveLegende({ nom: "A", periode: "1997-2008", titre: "Capitaine", description: "x", photoUrl: "/a.png" });
    const b = await repo.saveLegende({ nom: "B" });
    await repo.reorder("legende", [b.id, a.id]);
    expect((await repo.getLegendes()).map((l) => l.nom)).toEqual(["B", "A"]);
    await repo.saveLegende({ id: a.id, nom: "A bis" });
    expect((await repo.getLegendeById(a.id))?.nom).toBe("A bis");
    await repo.deleteLegende(b.id);
    expect(await repo.getLegendes()).toHaveLength(1);
  });

  it("gère les liens des réseaux sociaux dans l'ordre choisi", async () => {
    await repo.saveReseau({ reseau: "facebook", url: "https://facebook.com/x" });
    const yt = await repo.saveReseau({ reseau: "youtube", url: "https://youtube.com/@x" });
    expect((await repo.getReseaux()).map((r) => r.reseau)).toEqual(["facebook", "youtube"]);
    await repo.deleteReseau(yt.id);
    expect(await repo.getReseaux()).toHaveLength(1);
  });
});

describe("réglages et ABC Cares", () => {
  it("renvoie des réglages par défaut tant que rien n'est enregistré", async () => {
    expect(await repo.getReglages()).toMatchObject({
      logoUrl: null, heroMediaUrl: null, heroMediaType: "video", saisonCourante: "2025-2026", abcCaresCategorieId: null,
    });
  });

  it("enregistre les réglages sans écraser ceux qu'on ne touche pas", async () => {
    await repo.saveReglages({ logoUrl: "/logo.png", heroMediaUrl: "/hero.jpg", heroMediaType: "image" });
    await repo.saveReglages({ saisonCourante: "2026-2027" });
    expect(await repo.getReglages()).toMatchObject({
      logoUrl: "/logo.png", heroMediaUrl: "/hero.jpg", heroMediaType: "image", saisonCourante: "2026-2027",
    });
  });

  it("filtre les actualités par catégorie", async () => {
    const cares = await repo.saveCategorie({ titre: "ABC Cares" });
    await repo.saveActualite({ titre: "Don de ballons", date: d("2026-02-01"), categorieId: cares.id });
    await repo.saveActualite({ titre: "Victoire", date: d("2026-02-02") });
    expect((await repo.getActualites({ categorieId: cares.id })).map((a) => a.titre)).toEqual(["Don de ballons"]);
  });
});
