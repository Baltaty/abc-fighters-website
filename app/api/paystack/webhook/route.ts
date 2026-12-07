import { NextResponse } from "next/server";
import { signatureValide, lireTransaction } from "@/lib/paystack";
import { finaliserPaiement } from "@/lib/espace/finaliser";

// Notification serveur de Paystack : fait foi même si le visiteur ferme la page avant le retour sur le site.
export async function POST(request: Request) {
  const corps = await request.text();
  if (!signatureValide(corps, request.headers.get("x-paystack-signature"))) {
    return NextResponse.json({ error: "Signature invalide" }, { status: 401 });
  }
  let evenement: { event?: string; data?: { reference?: string } & Parameters<typeof lireTransaction>[0] };
  try {
    evenement = JSON.parse(corps);
  } catch {
    return NextResponse.json({ error: "Corps illisible" }, { status: 400 });
  }
  const ref = evenement.data?.reference;
  if ((evenement.event === "charge.success" || evenement.event === "charge.failed") && ref) {
    await finaliserPaiement(ref, lireTransaction(evenement.data!));
  }
  return NextResponse.json({ ok: true });
}
