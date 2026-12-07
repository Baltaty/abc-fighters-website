import { type NextRequest, NextResponse } from "next/server";
import { traiterRetour } from "@/lib/espace/finaliser";

// Paystack renvoie ici le navigateur après le paiement (?reference=…).
export async function GET(request: NextRequest) {
  const ref = request.nextUrl.searchParams.get("reference") ?? request.nextUrl.searchParams.get("trxref") ?? "";
  const cible = /^[A-Z0-9-]{6,80}$/.test(ref) ? await traiterRetour(ref) : "/espace?paiement=echec";
  return NextResponse.redirect(new URL(cible, request.url), 303);
}
