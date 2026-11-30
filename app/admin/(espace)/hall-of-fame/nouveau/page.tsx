import Link from "next/link";
import { Icon } from "@/components/admin/Icon";
import { requireAdmin } from "@/lib/auth/session";
import { isBlobConfigured } from "@/lib/storage";
import { LegendeForm } from "@/components/admin/LegendeForm";

export const metadata = { title: "Ajouter une légende" };

export default async function NouvelleLegende() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/hall-of-fame" className="breadcrumb"><Icon name="arrow-left" />Hall of Fame</Link>
      <div className="page-head"><h1>Nouvelle <strong>légende</strong></h1></div>
      <LegendeForm blobEnabled={isBlobConfigured()} />
    </>
  );
}
