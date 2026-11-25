import Link from "next/link";
import { Icon } from "@/components/admin/Icon";
import { requireAdmin } from "@/lib/auth/session";
import { isBlobConfigured } from "@/lib/storage";
import { PartenaireForm } from "@/components/admin/PartenaireForm";

export const metadata = { title: "Ajouter un partenaire" };

export default async function NouveauPartenaire() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/partenaires" className="breadcrumb"><Icon name="arrow-left" />Partenaires</Link>
      <div className="page-head"><h1>Nouveau <strong>partenaire</strong></h1></div>
      <PartenaireForm blobEnabled={isBlobConfigured()} />
    </>
  );
}
