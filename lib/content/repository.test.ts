import { describe, it, expect } from "vitest";
import { setupTestDb } from "@/tests/setup-db";
import * as repo from "./repository";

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

describe("pages légales", () => {
  it("crée puis met à jour une page par type", async () => {
    await repo.savePageLegale("mentions-legales", "<p>v1</p>");
    await repo.savePageLegale("mentions-legales", "<p>v2</p>");
    expect((await repo.getPageLegale("mentions-legales"))?.contenu).toBe("<p>v2</p>");
    expect(await repo.getPageLegale("confidentialite")).toBeNull();
  });
});

describe("effectifs, partenaires, produits", () => {
  it("filtre les joueurs par équipe et respecte l'ordre", async () => {
    await repo.saveJoueur({ equipe: "masculine", nom: "B", numero: 2, ordre: 2 });
    await repo.saveJoueur({ equipe: "masculine", nom: "A", numero: 1, ordre: 1 });
    await repo.saveJoueur({ equipe: "feminine", nom: "F", numero: 9, ordre: 1 });
    expect((await repo.getJoueurs("masculine")).map((j) => j.nom)).toEqual(["A", "B"]);
    expect((await repo.getJoueurs("feminine")).map((j) => j.nom)).toEqual(["F"]);
  });

  it("place un nouvel élément sans ordre explicite en dernier", async () => {
    await repo.savePartenaire({ nom: "P1", logoUrl: "/a.png", ordre: 5 });
    await repo.savePartenaire({ nom: "P2", logoUrl: "/b.png" });
    expect((await repo.getPartenaires()).map((p) => p.nom)).toEqual(["P1", "P2"]);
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
