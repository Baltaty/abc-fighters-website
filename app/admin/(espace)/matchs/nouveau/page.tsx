import Link from "next/link";
import { requireAdmin } from "@/lib/auth/session";
import { isBlobConfigured } from "@/lib/storage";
import { MatchForm } from "@/components/admin/MatchForm";

export const metadata = { title: "Nouveau match" };

export default async function NouveauMatch() {
  await requireAdmin();
  return (
    <>
      <div className="breadcrumb"><Link href="/admin/matchs">Matchs</Link> /</div>
      <div className="page-head"><h1>Nouveau match</h1></div>
      <MatchForm blobEnabled={isBlobConfigured()} />
    </>
  );
}
