import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/admin/Icon";
import { requireAdmin } from "@/lib/auth/session";
import { getAdversaireById } from "@/lib/content/repository";
import { isBlobConfigured } from "@/lib/storage";
import { parseId } from "@/lib/admin/parse";
import { AdversaireForm } from "@/components/admin/AdversaireForm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { deleteAdversaireAction } from "@/app/admin/actions";

export const metadata = { title: "Modifier l'équipe adverse" };

export default async function EditAdversaire({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = parseId((await params).id);
  const adversaire = id ? await getAdversaireById(id) : null;
  if (!adversaire) notFound();
  return (
    <>
      <Link href="/admin/adversaires" className="breadcrumb"><Icon name="arrow-left" />Équipes adverses</Link>
      <div className="page-head">
        <h1>{adversaire.nom}</h1>
        <DeleteButton
          action={deleteAdversaireAction}
          id={adversaire.id}
          confirmMessage={`Supprimer ${adversaire.nom} ? Ses matchs déjà créés restent affichés avec son nom et son logo.`}
        />
      </div>
      <AdversaireForm adversaire={adversaire} blobEnabled={isBlobConfigured()} />
    </>
  );
}
