import { notFound } from "next/navigation";
import { Icon } from "@/components/admin/Icon";
import { requireAdmin } from "@/lib/auth/session";
import { getPageLegale } from "@/lib/content/repository";
import { isBlobConfigured } from "@/lib/storage";
import { savePageLegaleAction } from "@/app/admin/actions";
import { AdminForm, SubmitButton } from "@/components/admin/Form";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { formatDateTime } from "@/lib/admin/format";
import type { PageLegaleType } from "@/lib/db/schema";

const TITLES: Record<PageLegaleType, [string, string]> = {
  "mentions-legales": ["Mentions ", "légales"],
  confidentialite: ["Politique de ", "confidentialité"],
};

export async function generateMetadata({ params }: { params: Promise<{ type: string }> }) {
  return { title: TITLES[(await params).type as PageLegaleType]?.join("") ?? "Page légale" };
}

export default async function PageLegaleAdmin({ params }: { params: Promise<{ type: string }> }) {
  await requireAdmin();
  const type = (await params).type as PageLegaleType;
  if (!(type in TITLES)) notFound();
  const page = await getPageLegale(type);
  return (
    <>
      <div className="page-head">
        <div>
          <h1>{TITLES[type][0]}<strong>{TITLES[type][1]}</strong></h1>
          <p>{page ? `Dernière modification : ${formatDateTime(page.updatedAt)}` : "Page encore vide."}</p>
        </div>
        <a className="btn btn-outline" href={`/${type}`} target="_blank" rel="noopener"><Icon name="eye" />Voir sur le site</a>
      </div>
      <AdminForm action={savePageLegaleAction}>
        <input type="hidden" name="type" value={type} />
        <div className="panel">
          <RichTextEditor name="contenu" label="Contenu" defaultValue={page?.contenu} blobEnabled={isBlobConfigured()} />
        </div>
        <div className="form-actions"><SubmitButton>Enregistrer et publier</SubmitButton></div>
      </AdminForm>
    </>
  );
}
