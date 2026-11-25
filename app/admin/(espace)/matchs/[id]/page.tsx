import Link from "next/link";
import { Icon } from "@/components/admin/Icon";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { getMatchById } from "@/lib/content/repository";
import { isBlobConfigured } from "@/lib/storage";
import { parseId } from "@/lib/admin/parse";
import { MatchForm } from "@/components/admin/MatchForm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { deleteMatchAction } from "@/app/admin/actions";

export const metadata = { title: "Modifier le match" };

export default async function EditMatch({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = parseId((await params).id);
  const match = id ? await getMatchById(id) : null;
  if (!match) notFound();
  return (
    <>
      <Link href="/admin/matchs" className="breadcrumb"><Icon name="arrow-left" />Matchs</Link>
      <div className="page-head">
        <h1>{match.domicile} <strong>vs</strong> {match.exterieur}</h1>
        <DeleteButton action={deleteMatchAction} id={match.id} confirmMessage={`Supprimer le match ${match.domicile} vs ${match.exterieur} ?`} />
      </div>
      <MatchForm match={match} blobEnabled={isBlobConfigured()} />
    </>
  );
}
