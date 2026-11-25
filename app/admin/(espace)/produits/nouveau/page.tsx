import Link from "next/link";
import { requireAdmin } from "@/lib/auth/session";
import { isBlobConfigured } from "@/lib/storage";
import { ProduitForm } from "@/components/admin/ProduitForm";

export const metadata = { title: "Ajouter un produit" };

export default async function NouveauProduit() {
  await requireAdmin();
  return (
    <>
      <div className="breadcrumb"><Link href="/admin/produits">Boutique</Link> /</div>
      <div className="page-head"><h1>Ajouter un produit</h1></div>
      <ProduitForm blobEnabled={isBlobConfigured()} />
    </>
  );
}
