import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "./password";

describe("password", () => {
  it("vérifie un mot de passe correct", async () => {
    const hash = await hashPassword("Fighters#1997");
    expect(await verifyPassword("Fighters#1997", hash)).toBe(true);
  });
  it("rejette un mot de passe incorrect", async () => {
    const hash = await hashPassword("Fighters#1997");
    expect(await verifyPassword("fighters#1997", hash)).toBe(false);
  });
  it("ne stocke jamais le mot de passe en clair et sale chaque hash", async () => {
    const a = await hashPassword("secret-123");
    const b = await hashPassword("secret-123");
    expect(a).not.toContain("secret-123");
    expect(a).not.toBe(b);
  });
  it("rejette un hash mal formé sans lever d'erreur", async () => {
    expect(await verifyPassword("x", "n'importe quoi")).toBe(false);
  });
});
