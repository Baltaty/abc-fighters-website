import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { signSession, verifySession } from "@/lib/auth/token";
import { getCompte } from "./comptes";

const COOKIE = "abc_espace_session";
const TTL = 60 * 60 * 24 * 30; // 30 jours
const TTL_REINIT = 60 * 60; // lien de réinitialisation : 1 heure

function secret(suffixe = "") {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET doit être défini (32 caractères minimum).");
  return `${s}:espace${suffixe}`;
}

export async function ouvrirSession(compte: { id: number; sessionVersion: number }) {
  (await cookies()).set(COOKIE, signSession({ userId: compte.id, version: compte.sessionVersion }, secret(), TTL), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: TTL,
  });
}

export async function fermerSession() {
  (await cookies()).delete(COOKIE);
}

export const compteConnecte = cache(async () => {
  const payload = verifySession((await cookies()).get(COOKIE)?.value, secret());
  if (!payload) return null;
  const compte = await getCompte(payload.userId);
  if (!compte || compte.sessionVersion !== payload.version) return null;
  return compte;
});

export async function exigerCompte(retour = "/espace") {
  const compte = await compteConnecte();
  if (!compte) redirect(`/espace/connexion?retour=${encodeURIComponent(retour)}`);
  return compte;
}

// Lien de réinitialisation : signé, valable 1 heure, périmé dès que le mot de passe change.
export function jetonReinitialisation(compte: { id: number; sessionVersion: number }) {
  return signSession({ userId: compte.id, version: compte.sessionVersion }, secret(":reinit"), TTL_REINIT);
}

export async function compteDuJeton(jeton: string) {
  const payload = verifySession(jeton, secret(":reinit"));
  if (!payload) return null;
  const compte = await getCompte(payload.userId);
  return compte && compte.sessionVersion === payload.version ? compte : null;
}
