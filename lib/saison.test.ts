import { describe, it, expect } from "vitest";
import { isSaison, saisonSuivante, saisonPrecedente, trierSaisons } from "./saison";

describe("saisons", () => {
  it("reconnaît une saison « AAAA-AAAA » sur deux années consécutives", () => {
    expect(isSaison("2025-2026")).toBe(true);
    expect(isSaison("2025-2027")).toBe(false);
    expect(isSaison("2025/2026")).toBe(false);
    expect(isSaison("2025")).toBe(false);
  });
  it("calcule la saison suivante et la précédente", () => {
    expect(saisonSuivante("2025-2026")).toBe("2026-2027");
    expect(saisonPrecedente("2025-2026")).toBe("2024-2025");
  });
  it("trie de la plus récente à la plus ancienne, sans doublon", () => {
    expect(trierSaisons(["2024-2025", "2026-2027", "2024-2025", "2025-2026"])).toEqual(["2026-2027", "2025-2026", "2024-2025"]);
  });
});
