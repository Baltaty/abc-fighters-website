import { describe, it, expect } from "vitest";
import { signSession, verifySession } from "./token";

const SECRET = "test-secret-au-moins-32-caracteres-long!!";

describe("session token", () => {
  it("relit l'identifiant et la version de session d'un jeton valide", () => {
    const token = signSession({ userId: 42, version: 3 }, SECRET, 3600);
    expect(verifySession(token, SECRET)).toMatchObject({ userId: 42, version: 3 });
  });
  it("rejette un jeton signé avec un autre secret", () => {
    const token = signSession({ userId: 42, version: 0 }, SECRET, 3600);
    expect(verifySession(token, SECRET + "x")).toBeNull();
  });
  it("rejette un jeton dont le contenu a été modifié", () => {
    const token = signSession({ userId: 42, version: 0 }, SECRET, 3600);
    const [, sig] = token.split(".");
    const forged = Buffer.from(JSON.stringify({ userId: 1, version: 0, exp: 9999999999 })).toString("base64url");
    expect(verifySession(`${forged}.${sig}`, SECRET)).toBeNull();
  });
  it("rejette un jeton expiré", () => {
    const token = signSession({ userId: 42, version: 0 }, SECRET, -1);
    expect(verifySession(token, SECRET)).toBeNull();
  });
  it("rejette les valeurs absentes ou mal formées", () => {
    expect(verifySession(undefined, SECRET)).toBeNull();
    expect(verifySession("abc", SECRET)).toBeNull();
  });
});
