import Link from "next/link";
import { Icon } from "@/components/admin/Icon";
import { requireAdmin } from "@/lib/auth/session";
import { isBlobConfigured } from "@/lib/storage";
import { AdversaireForm } from "@/components/admin/AdversaireForm";

export const metadata = { title: "Ajouter une équipe adverse" };

export default async function NouvelAdversaire() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/adversaires" className="breadcrumb"><Icon name="arrow-left" />Équipes adverses</Link>
      <div className="page-head"><h1>Nouvelle <strong>équipe adverse</strong></h1></div>
      <AdversaireForm blobEnabled={isBlobConfigured()} />
    </>
  );
}
