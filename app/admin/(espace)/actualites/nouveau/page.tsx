import Link from "next/link";
import { requireAdmin } from "@/lib/auth/session";
import { getCategories } from "@/lib/content/repository";
import { isBlobConfigured } from "@/lib/storage";
import { ActualiteForm } from "@/components/admin/ActualiteForm";

export const metadata = { title: "Nouvelle actualité" };

export default async function NouvelleActualite() {
  await requireAdmin();
  return (
    <>
      <div className="breadcrumb"><Link href="/admin/actualites">Actualités</Link> /</div>
      <div className="page-head"><h1>Nouvelle actualité</h1></div>
      <ActualiteForm categories={await getCategories()} blobEnabled={isBlobConfigured()} />
    </>
  );
}
