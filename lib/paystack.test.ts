import { describe, it, expect } from "vitest";
import { createHmac } from "node:crypto";
import { signatureValide, lireTransaction, enSousUnites, nouvelleReference } from "./paystack";

describe("Paystack", () => {
  it("n'accepte que les notifications signées avec la clé secrète", () => {
    const corps = JSON.stringify({ event: "charge.success", data: { reference: "X" } });
    const sig = createHmac("sha512", "sk_test_abc").update(corps).digest("hex");
    expect(signatureValide(corps, sig, "sk_test_abc")).toBe(true);
    expect(signatureValide(corps + " ", sig, "sk_test_abc")).toBe(false);
    expect(signatureValide(corps, sig, "autre")).toBe(false);
    expect(signatureValide(corps, null, "sk_test_abc")).toBe(false);
    expect(signatureValide(corps, sig, undefined)).toBe(false);
  });

  it("lit une transaction et convertit les montants", () => {
    expect(enSousUnites(40_000)).toBe(4_000_000);
    expect(lireTransaction({ status: "success", amount: 4_000_000, currency: "XOF", channel: "mobile_money", paid_at: "2026-12-07T10:00:00Z" }))
      .toMatchObject({ statut: "reussi", montant: 40_000, devise: "XOF", canal: "mobile_money" });
    expect(lireTransaction({ status: "abandoned" }).statut).toBe("echoue");
    expect(lireTransaction({ status: "ongoing" }).statut).toBe("en_attente");
  });

  it("génère des références uniques", () => {
    const a = nouvelleReference("ACA"), b = nouvelleReference("ACA");
    expect(a).toMatch(/^ACA-/);
    expect(a).not.toBe(b);
  });
});
