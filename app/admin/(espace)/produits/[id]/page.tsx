import Link from "next/link";
import { Icon } from "@/components/admin/Icon";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { getProduitById } from "@/lib/content/repository";
import { isBlobConfigured } from "@/lib/storage";
import { parseId } from "@/lib/admin/parse";
import { ProduitForm } from "@/components/admin/ProduitForm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { deleteProduitAction } from "@/app/admin/actions";

export const metadata = { title: "Modifier le produit" };

export default async function EditProduit({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = parseId((await params).id);
  const produit = id ? await getProduitById(id) : null;
  if (!produit) notFound();
  return (
    <>
      <Link href="/admin/produits" className="breadcrumb"><Icon name="arrow-left" />Boutique</Link>
      <div className="page-head">
        <h1>{produit.titre}</h1>
        <DeleteButton action={deleteProduitAction} id={produit.id} confirmMessage={`Retirer « ${produit.titre} » de la boutique ?`} />
      </div>
      <ProduitForm produit={produit} blobEnabled={isBlobConfigured()} />
    </>
  );
}
