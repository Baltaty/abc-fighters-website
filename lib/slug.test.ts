import { describe, it, expect } from "vitest";
import { slugify } from "./slug";

describe("slugify", () => {
  it("met en minuscules et remplace les espaces par des tirets", () => {
    expect(slugify("Nouveau Partenaire Officiel")).toBe("nouveau-partenaire-officiel");
  });
  it("retire les accents et la ponctuation française", () => {
    expect(slugify("L'ABC sélectionné en équipe nationale !")).toBe("l-abc-selectionne-en-equipe-nationale");
  });
  it("fusionne les séparateurs et coupe ceux des extrémités", () => {
    expect(slugify("  --Moussa   Koné -- ")).toBe("moussa-kone");
  });
  it("tronque à 96 caractères sans finir par un tiret", () => {
    const s = slugify("a ".repeat(100));
    expect(s.length).toBeLessThanOrEqual(96);
    expect(s.endsWith("-")).toBe(false);
  });
});
