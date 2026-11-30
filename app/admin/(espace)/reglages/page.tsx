import { requireAdmin } from "@/lib/auth/session";
import { getReglages, getCategories } from "@/lib/content/repository";
import { isBlobConfigured } from "@/lib/storage";
import { ReglagesForm } from "@/components/admin/ReglagesForm";

export const metadata = { title: "Réglages du site" };

export default async function ReglagesAdmin() {
  await requireAdmin();
  const [reglages, categories] = await Promise.all([getReglages(), getCategories()]);
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Réglages du <strong>site</strong></h1>
          <p>Logo, ouverture de l&apos;accueil, saison en cours et page ABC Cares.</p>
        </div>
      </div>
      <ReglagesForm reglages={reglages} categories={categories} blobEnabled={isBlobConfigured()} />
    </>
  );
}
