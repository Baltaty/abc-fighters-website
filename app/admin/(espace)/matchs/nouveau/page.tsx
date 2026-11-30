import Link from "next/link";
import { Icon } from "@/components/admin/Icon";
import { requireAdmin } from "@/lib/auth/session";
import { getAdversaires } from "@/lib/content/repository";
import { MatchForm } from "@/components/admin/MatchForm";

export const metadata = { title: "Nouveau match" };

export default async function NouveauMatch() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/matchs" className="breadcrumb"><Icon name="arrow-left" />Matchs</Link>
      <div className="page-head"><h1>Nouveau <strong>match</strong></h1></div>
      <MatchForm adversaires={await getAdversaires()} />
    </>
  );
}
