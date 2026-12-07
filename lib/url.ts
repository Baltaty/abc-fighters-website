import "server-only";
import { headers } from "next/headers";

// Adresse publique du site, pour les liens de retour de paiement et les e-mails.
export async function urlDuSite(): Promise<string> {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  // En production Vercel : le domaine principal du projet, jamais un en-tête Host fourni par le visiteur
  // (un lien de réinitialisation ne doit pas pouvoir pointer vers un autre site).
  if (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
