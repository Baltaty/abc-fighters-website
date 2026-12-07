import { type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { listeAbonnes } from "@/lib/espace/abonnes";
import { passParId } from "@/lib/abonnements";
import { csv } from "@/lib/admin/csv";

export async function GET(request: NextRequest) {
  if (!(await getCurrentUser())) return new Response("Non autorisé", { status: 401 });
  const sp = request.nextUrl.searchParams;
  const rows = await listeAbonnes({ pass: sp.get("pass") || undefined, statut: sp.get("statut") || undefined });
  const contenu = csv(
    ["Numéro", "Prénom", "Nom", "Pass", "Montant (FCFA)", "E-mail", "Téléphone", "T-shirt", "Statut", "Payé le", "Goodies remis"],
    rows.map((a) => [
      a.numero, a.prenom, a.nom, passParId(a.pass)?.nom ?? a.pass, passParId(a.pass)?.prix, a.email, a.telephone, a.tailleTshirt,
      a.statut === "actif" ? "Actif" : "Paiement non abouti", a.payeLe?.toLocaleDateString("fr-FR"), a.goodiesRemis,
    ]),
  );
  return new Response(contenu, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="abonnes.csv"`, "Cache-Control": "no-store" },
  });
}
