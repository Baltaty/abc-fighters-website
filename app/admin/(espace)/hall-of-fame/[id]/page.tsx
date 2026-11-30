import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/admin/Icon";
import { requireAdmin } from "@/lib/auth/session";
import { getLegendeById } from "@/lib/content/repository";
import { isBlobConfigured } from "@/lib/storage";
import { parseId } from "@/lib/admin/parse";
import { LegendeForm } from "@/components/admin/LegendeForm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { deleteLegendeAction } from "@/app/admin/actions";

export const metadata = { title: "Modifier la légende" };

export default async function EditLegende({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = parseId((await params).id);
  const legende = id ? await getLegendeById(id) : null;
  if (!legende) notFound();
  return (
    <>
      <Link href="/admin/hall-of-fame" className="breadcrumb"><Icon name="arrow-left" />Hall of Fame</Link>
      <div className="page-head">
        <h1>{legende.nom}</h1>
        <DeleteButton action={deleteLegendeAction} id={legende.id} confirmMessage={`Retirer ${legende.nom} du Hall of Fame ?`} />
      </div>
      <LegendeForm legende={legende} blobEnabled={isBlobConfigured()} />
    </>
  );
}
