import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { getJoueurById } from "@/lib/content/repository";
import { isBlobConfigured } from "@/lib/storage";
import { parseId } from "@/lib/admin/parse";
import { JoueurForm } from "@/components/admin/JoueurForm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { deleteJoueurAction } from "@/app/admin/actions";

export const metadata = { title: "Modifier le joueur" };

export default async function EditJoueur({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = parseId((await params).id);
  const joueur = id ? await getJoueurById(id) : null;
  if (!joueur) notFound();
  return (
    <>
      <div className="breadcrumb"><Link href={`/admin/joueurs?equipe=${joueur.equipe}&saison=${joueur.saison}`}>Effectifs</Link> /</div>
      <div className="page-head">
        <h1>{joueur.nom}</h1>
        <DeleteButton action={deleteJoueurAction} id={joueur.id} confirmMessage={`Retirer ${joueur.nom} de l'effectif ?`} />
      </div>
      <JoueurForm joueur={joueur} equipe={joueur.equipe} saison={joueur.saison} blobEnabled={isBlobConfigured()} />
    </>
  );
}
