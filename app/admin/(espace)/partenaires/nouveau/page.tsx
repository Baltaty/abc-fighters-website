import Link from "next/link";
import { requireAdmin } from "@/lib/auth/session";
import { isBlobConfigured } from "@/lib/storage";
import { PartenaireForm } from "@/components/admin/PartenaireForm";

export const metadata = { title: "Ajouter un partenaire" };

export default async function NouveauPartenaire() {
  await requireAdmin();
  return (
    <>
      <div className="breadcrumb"><Link href="/admin/partenaires">Partenaires</Link> /</div>
      <div className="page-head"><h1>Ajouter un partenaire</h1></div>
      <PartenaireForm blobEnabled={isBlobConfigured()} />
    </>
  );
}
