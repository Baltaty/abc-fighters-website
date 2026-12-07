import { type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { listeInscriptions } from "@/lib/espace/inscriptions";
import { nomCategorie } from "@/lib/academy";
import { csv } from "@/lib/admin/csv";

export async function GET(request: NextRequest) {
  if (!(await getCurrentUser())) return new Response("Non autorisé", { status: 401 });
  const sp = request.nextUrl.searchParams;
  const rows = await listeInscriptions({ categorie: sp.get("categorie") || undefined, statut: sp.get("statut") || undefined });
  const contenu = csv(
    ["Joueur", "Date de naissance", "Catégorie", "Séances/sem.", "Sexe", "Nationalité", "Commune", "Établissement", "Ancien club", "Niveau", "Maillot",
      "Contact", "E-mail", "Responsable", "Lien", "Tél. responsable", "Compétitions", "Urgence médicale", "Droit à l'image", "Statut", "Mois payés", "Inscrit le"],
    rows.map(({ inscription: i, moisPayes }) => [
      i.nomJoueur, i.dateNaissance, nomCategorie(i.categorie), i.seances, i.sexe, i.nationalite, i.commune, i.etablissement, i.ancienClub, i.niveau, i.tailleMaillot,
      i.contact, i.email, i.responsableNom, i.responsableLien, i.responsableTelephone, i.autorisationCompetition, i.autorisationMedicale, i.droitImage,
      i.statut === "inscrit" ? "Inscrit" : "En attente de paiement", moisPayes, i.createdAt.toLocaleDateString("fr-FR"),
    ]),
  );
  return new Response(contenu, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="academy-inscriptions.csv"`, "Cache-Control": "no-store" },
  });
}
