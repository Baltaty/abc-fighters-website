import Link from "next/link";
import { Icon } from "@/components/admin/Icon";
import { requireAdmin } from "@/lib/auth/session";
import { isBlobConfigured } from "@/lib/storage";
import { getPartenaires } from "@/lib/content/repository";
import { PartenaireForm } from "@/components/admin/PartenaireForm";

export const metadata = { title: "Ajouter un partenaire" };

export default async function NouveauPartenaire({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  await requireAdmin();
  const type = (await searchParams).type === "equipementier" ? "equipementier" : "partenaire";
  return (
    <>
      <Link href="/admin/partenaires" className="breadcrumb"><Icon name="arrow-left" />Partenaires</Link>
      <div className="page-head"><h1>Nouveau <strong>{type === "equipementier" ? "équipementier" : "partenaire"}</strong></h1></div>
      <PartenaireForm type={type} blobEnabled={isBlobConfigured()} autresLogos={(await getPartenaires()).map((p) => p.logoUrl)} />
    </>
  );
}
