import Link from "next/link";
import { Icon } from "@/components/admin/Icon";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { getPartenaireById, getPartenaires } from "@/lib/content/repository";
import { isBlobConfigured } from "@/lib/storage";
import { parseId } from "@/lib/admin/parse";
import { PartenaireForm } from "@/components/admin/PartenaireForm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { deletePartenaireAction } from "@/app/admin/actions";

export const metadata = { title: "Modifier le partenaire" };

export default async function EditPartenaire({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = parseId((await params).id);
  const partenaire = id ? await getPartenaireById(id) : null;
  if (!partenaire) notFound();
  return (
    <>
      <Link href="/admin/partenaires" className="breadcrumb"><Icon name="arrow-left" />Partenaires</Link>
      <div className="page-head">
        <h1>{partenaire.nom}</h1>
        <DeleteButton action={deletePartenaireAction} id={partenaire.id} confirmMessage={`Retirer ${partenaire.nom} des partenaires ?`} />
      </div>
      <PartenaireForm partenaire={partenaire} blobEnabled={isBlobConfigured()} autresLogos={(await getPartenaires()).filter((p) => p.id !== partenaire.id).map((p) => p.logoUrl)} />
    </>
  );
}
