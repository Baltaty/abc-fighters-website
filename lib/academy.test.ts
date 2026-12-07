import { describe, it, expect } from "vitest";
import { categoriePour, montantInscription, tarifs, moisDeLaSaison, libelleMois, formatFcfa } from "./academy";

describe("ABC Academy", () => {
  it("classe par année de naissance (âge atteint en 2026)", () => {
    expect(categoriePour("2008-03-01")).toBe("espoirs");
    expect(categoriePour("2005-12-31")).toBe("espoirs");
    expect(categoriePour("2010-06-15")).toBe("juniors");
    expect(categoriePour("2014-01-01")).toBe("minimes");
    expect(categoriePour("2020-05-05")).toBe("poussins");
    expect(categoriePour("2021-01-01")).toBeNull(); // 5 ans
    expect(categoriePour("2004-01-01")).toBeNull(); // 22 ans
    expect(categoriePour("")).toBeNull();
  });

  it("calcule les tarifs et le premier paiement", () => {
    expect(tarifs("espoirs", 2)).toEqual({ inscription: 30_000, mensualite: 10_000 });
    expect(montantInscription("espoirs", 1)).toBe(40_000);
    expect(montantInscription("cadets", 1)).toBe(80_000);
    expect(montantInscription("poussins", 2)).toBe(95_000);
  });

  it("liste les mois dus à partir du mois d'inscription", () => {
    expect(moisDeLaSaison(new Date("2026-07-10"))).toHaveLength(10);
    expect(moisDeLaSaison(new Date("2026-07-10"))[0]).toBe("2026-09");
    const dec = moisDeLaSaison(new Date("2026-12-07"));
    expect(dec[0]).toBe("2026-12");
    expect(dec.at(-1)).toBe("2027-06");
    expect(dec).toHaveLength(7);
    expect(moisDeLaSaison(new Date("2027-08-01"))).toEqual([]);
  });

  it("formate mois et montants", () => {
    expect(libelleMois("2027-01")).toBe("Janvier 2027");
    expect(formatFcfa(1_000_000)).toBe("1 000 000 FCFA");
  });
});
