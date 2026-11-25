import { describe, it, expect } from "vitest";
import { pathsFor } from "./revalidate";

describe("pathsFor", () => {
  it("actualité : accueil, liste et articles", () => {
    // Les pages sont dans le groupe (site) : le motif dynamique doit l'inclure, sinon rien n'est invalidé.
    expect(pathsFor("actualite")).toEqual([["/"], ["/actualites"], ["/(site)/actualites/[slug]", "page"]]);
  });
  it("catégorie : mêmes pages que les actualités", () => {
    expect(pathsFor("categorie")).toEqual(pathsFor("actualite"));
  });
  it("match : accueil", () => {
    expect(pathsFor("match")).toEqual([["/"]]);
  });
  it("page légale : uniquement la page concernée", () => {
    expect(pathsFor("pageLegale", "mentions-legales")).toEqual([["/mentions-legales"]]);
  });
  it("joueur : la page d'effectif de l'équipe", () => {
    expect(pathsFor("joueur", "feminine")).toEqual([["/effectif-feminin"]]);
  });
  it("partenaire : toutes les pages publiques (logos dans le pied de page)", () => {
    const paths = pathsFor("partenaire").map((t) => t[0]);
    for (const p of ["/", "/actualites", "/(site)/actualites/[slug]", "/effectif-masculin", "/effectif-feminin", "/partenaires", "/histoire", "/contact", "/mentions-legales", "/confidentialite"]) {
      expect(paths).toContain(p);
    }
  });
  it("produit : accueil", () => {
    expect(pathsFor("produit")).toEqual([["/"]]);
  });
});
