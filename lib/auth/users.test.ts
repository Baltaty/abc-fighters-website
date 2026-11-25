import { describe, it, expect } from "vitest";
import { setupTestDb } from "@/tests/setup-db";
import * as users from "./users";

setupTestDb();

describe("administrateurs", () => {
  it("authentifie avec le bon mot de passe, e-mail insensible à la casse", async () => {
    await users.createUser({ email: "Admin@ABC.ci", nom: "Admin", password: "motdepasse-solide" });
    expect((await users.authenticate("admin@abc.ci", "motdepasse-solide"))?.nom).toBe("Admin");
    expect(await users.authenticate("admin@abc.ci", "mauvais")).toBeNull();
    expect(await users.authenticate("inconnu@abc.ci", "motdepasse-solide")).toBeNull();
  });

  it("n'expose jamais le hash du mot de passe", async () => {
    const u = await users.createUser({ email: "a@abc.ci", nom: "A", password: "motdepasse-solide" });
    expect(u).not.toHaveProperty("passwordHash");
    expect((await users.listUsers())[0]).not.toHaveProperty("passwordHash");
  });

  it("refuse un mot de passe trop court", async () => {
    await expect(users.createUser({ email: "a@abc.ci", nom: "A", password: "court" })).rejects.toThrow(/10 caractères/);
  });

  it("refuse un e-mail déjà utilisé", async () => {
    await users.createUser({ email: "a@abc.ci", nom: "A", password: "motdepasse-solide" });
    await expect(users.createUser({ email: "A@abc.ci", nom: "B", password: "motdepasse-solide" })).rejects.toThrow(/déjà/);
  });

  it("change le mot de passe", async () => {
    const u = await users.createUser({ email: "a@abc.ci", nom: "A", password: "motdepasse-solide" });
    await users.updatePassword(u.id, "nouveau-motdepasse");
    expect(await users.authenticate("a@abc.ci", "motdepasse-solide")).toBeNull();
    expect(await users.authenticate("a@abc.ci", "nouveau-motdepasse")).not.toBeNull();
  });

  it("change la version de session quand le mot de passe change (déconnecte les autres sessions)", async () => {
    const u = await users.createUser({ email: "a@abc.ci", nom: "A", password: "motdepasse-solide" });
    const before = (await users.getSessionUser(u.id))!.sessionVersion;
    await users.updatePassword(u.id, "nouveau-motdepasse");
    expect((await users.getSessionUser(u.id))!.sessionVersion).toBe(before + 1);
  });

  it("interdit de supprimer le dernier administrateur", async () => {
    const a = await users.createUser({ email: "a@abc.ci", nom: "A", password: "motdepasse-solide" });
    const b = await users.createUser({ email: "b@abc.ci", nom: "B", password: "motdepasse-solide" });
    await users.deleteUser(b.id);
    await expect(users.deleteUser(a.id)).rejects.toThrow(/dernier/);
    expect(await users.listUsers()).toHaveLength(1);
  });
});
