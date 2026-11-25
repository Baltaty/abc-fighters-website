import Link from "next/link";
import { Icon } from "@/components/admin/Icon";
import { requireAdmin } from "@/lib/auth/session";
import { isBlobConfigured } from "@/lib/storage";
import { ProduitForm } from "@/components/admin/ProduitForm";

export const metadata = { title: "Ajouter un produit" };

export default async function NouveauProduit() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/produits" className="breadcrumb"><Icon name="arrow-left" />Boutique</Link>
      <div className="page-head"><h1>Nouveau <strong>produit</strong></h1></div>
      <ProduitForm blobEnabled={isBlobConfigured()} />
    </>
  );
}
