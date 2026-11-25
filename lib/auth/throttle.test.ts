import { describe, it, expect } from "vitest";
import { setupTestDb } from "@/tests/setup-db";
import { isLoginBlocked, recordLoginFailure, clearLoginFailures, LIMITS } from "./throttle";

setupTestDb();

describe("limitation des tentatives de connexion", () => {
  it("bloque un e-mail après trop d'échecs", async () => {
    for (let i = 0; i < LIMITS.perEmail; i++) {
      expect(await isLoginBlocked("a@abc.ci", "1.1.1.1")).toBe(false);
      await recordLoginFailure("a@abc.ci", `10.0.0.${i}`);
    }
    expect(await isLoginBlocked("A@abc.ci ", "9.9.9.9")).toBe(true);
    expect(await isLoginBlocked("autre@abc.ci", "9.9.9.9")).toBe(false);
  });

  it("bloque une adresse IP qui essaie beaucoup d'e-mails", async () => {
    for (let i = 0; i < LIMITS.perIp; i++) await recordLoginFailure(`u${i}@abc.ci`, "2.2.2.2");
    expect(await isLoginBlocked("nouveau@abc.ci", "2.2.2.2")).toBe(true);
    expect(await isLoginBlocked("nouveau@abc.ci", "3.3.3.3")).toBe(false);
  });

  it("efface les échecs d'un e-mail après une connexion réussie", async () => {
    for (let i = 0; i < LIMITS.perEmail; i++) await recordLoginFailure("a@abc.ci", "1.1.1.1");
    await clearLoginFailures("a@abc.ci");
    expect(await isLoginBlocked("a@abc.ci", "4.4.4.4")).toBe(false);
  });
});
