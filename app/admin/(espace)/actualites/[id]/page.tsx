import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { getActualiteById, getCategories } from "@/lib/content/repository";
import { isBlobConfigured } from "@/lib/storage";
import { parseId } from "@/lib/admin/parse";
import { ActualiteForm } from "@/components/admin/ActualiteForm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { deleteActualiteAction } from "@/app/admin/actions";

export const metadata = { title: "Modifier l'actualité" };

export default async function EditActualite({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = parseId((await params).id);
  const actualite = id ? await getActualiteById(id) : null;
  if (!actualite) notFound();
  return (
    <>
      <div className="breadcrumb"><Link href="/admin/actualites">Actualités</Link> /</div>
      <div className="page-head">
        <h1>{actualite.titre}</h1>
        <div className="quick-links">
          {actualite.publie && <a className="btn" href={`/actualites/${actualite.slug}`} target="_blank" rel="noopener">Voir sur le site ↗</a>}
          <DeleteButton action={deleteActualiteAction} id={actualite.id} confirmMessage={`Supprimer définitivement « ${actualite.titre} » ?`} />
        </div>
      </div>
      <ActualiteForm actualite={actualite} categories={await getCategories()} blobEnabled={isBlobConfigured()} />
    </>
  );
}
