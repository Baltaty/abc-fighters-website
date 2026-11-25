import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { signSession, verifySession } from "./token";
import { getSessionUser } from "./users";

const COOKIE = "abc_admin_session";
const TTL_SECONDS = 60 * 60 * 24 * 7; // 7 jours

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET doit être défini (32 caractères minimum).");
  return s;
}

export async function createSession(user: { id: number; sessionVersion: number }) {
  (await cookies()).set(COOKIE, signSession({ userId: user.id, version: user.sessionVersion }, secret(), TTL_SECONDS), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: TTL_SECONDS,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

// Relit l'utilisateur en base : un admin supprimé, ou dont le mot de passe a changé
// depuis l'ouverture de la session, perd l'accès immédiatement.
export const getCurrentUser = cache(async () => {
  const payload = verifySession((await cookies()).get(COOKIE)?.value, secret());
  if (!payload) return null;
  const user = await getSessionUser(payload.userId);
  if (!user || user.sessionVersion !== payload.version) return null;
  return user;
});

// À appeler dans chaque page et chaque Server Action de l'admin.
export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  return user;
}
