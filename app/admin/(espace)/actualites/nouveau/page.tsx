import Link from "next/link";
import { Icon } from "@/components/admin/Icon";
import { requireAdmin } from "@/lib/auth/session";
import { getCategories } from "@/lib/content/repository";
import { isBlobConfigured } from "@/lib/storage";
import { ActualiteForm } from "@/components/admin/ActualiteForm";

export const metadata = { title: "Nouvelle actualité" };

export default async function NouvelleActualite() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/actualites" className="breadcrumb"><Icon name="arrow-left" />Actualités</Link>
      <div className="page-head"><h1>Nouvelle <strong>actualité</strong></h1></div>
      <ActualiteForm categories={await getCategories()} blobEnabled={isBlobConfigured()} />
    </>
  );
}
