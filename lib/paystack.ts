import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

// Paiements via Paystack (Wave, Orange Money, MTN, carte…) en francs CFA (XOF).
// Sans clé secrète, hors production, les paiements passent par une page de simulation locale.

const API = "https://api.paystack.co";
export const DEVISE = "XOF";

export function paystackConfigure() {
  return Boolean(process.env.PAYSTACK_SECRET_KEY);
}

export function simulationActive() {
  return !paystackConfigure() && process.env.NODE_ENV !== "production";
}

function cle() {
  const k = process.env.PAYSTACK_SECRET_KEY;
  if (!k) throw new Error("Paiement en ligne indisponible pour le moment.");
  return k;
}

export function nouvelleReference(prefixe: string) {
  return `${prefixe}-${Date.now().toString(36)}-${randomBytes(5).toString("hex")}`.toUpperCase();
}

// Paystack compte en sous-unités de la devise (montant × 100), y compris pour le franc CFA.
export const enSousUnites = (fcfa: number) => fcfa * 100;

export async function initialiserPaiement(o: {
  email: string; montant: number; reference: string; callbackUrl: string; metadata?: Record<string, unknown>;
}): Promise<string> {
  if (simulationActive()) return `/paiement/simulation?reference=${encodeURIComponent(o.reference)}`;
  const res = await fetch(`${API}/transaction/initialize`, {
    method: "POST",
    headers: { Authorization: `Bearer ${cle()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      email: o.email,
      amount: enSousUnites(o.montant),
      currency: DEVISE,
      reference: o.reference,
      callback_url: o.callbackUrl,
      metadata: o.metadata,
    }),
    cache: "no-store",
  });
  const json = (await res.json().catch(() => null)) as { status?: boolean; message?: string; data?: { authorization_url?: string } } | null;
  if (!res.ok || !json?.status || !json.data?.authorization_url) {
    console.error("Paystack initialize", res.status, json?.message);
    throw new Error("Le paiement n'a pas pu démarrer. Réessayez dans un instant.");
  }
  return json.data.authorization_url;
}

export type TransactionPaystack = { statut: "reussi" | "echoue" | "en_attente"; montant: number; devise: string; canal?: string; payeLe?: Date; brut: unknown };

export function lireTransaction(data: { status?: string; amount?: number; currency?: string; channel?: string; paid_at?: string | null }): TransactionPaystack {
  const statut = data.status === "success" ? "reussi" : data.status === "failed" || data.status === "abandoned" || data.status === "reversed" ? "echoue" : "en_attente";
  return {
    statut,
    montant: Math.round((data.amount ?? 0) / 100),
    devise: data.currency ?? "",
    canal: data.channel,
    payeLe: data.paid_at ? new Date(data.paid_at) : undefined,
    brut: data,
  };
}

export async function verifierPaiement(reference: string): Promise<TransactionPaystack | null> {
  const res = await fetch(`${API}/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${cle()}` },
    cache: "no-store",
  });
  if (res.status === 404) return null;
  const json = (await res.json().catch(() => null)) as { status?: boolean; data?: Parameters<typeof lireTransaction>[0] } | null;
  if (!res.ok || !json?.status || !json.data) throw new Error("Vérification du paiement impossible.");
  return lireTransaction(json.data);
}

// Les notifications de Paystack sont signées (HMAC SHA-512 du corps brut avec la clé secrète).
export function signatureValide(corps: string, signature: string | null, secret = process.env.PAYSTACK_SECRET_KEY): boolean {
  if (!secret || !signature) return false;
  const attendu = Buffer.from(createHmac("sha512", secret).update(corps).digest("hex"));
  const recu = Buffer.from(signature);
  return attendu.length === recu.length && timingSafeEqual(attendu, recu);
}
