import Link from "next/link";
import { requireAdmin } from "@/lib/auth/session";
import { isBlobConfigured } from "@/lib/storage";
import { JoueurForm } from "@/components/admin/JoueurForm";

export const metadata = { title: "Ajouter un joueur" };

export default async function NouveauJoueur({ searchParams }: { searchParams: Promise<{ equipe?: string }> }) {
  await requireAdmin();
  const equipe = (await searchParams).equipe === "feminine" ? "feminine" : "masculine";
  return (
    <>
      <div className="breadcrumb"><Link href={`/admin/joueurs?equipe=${equipe}`}>Effectifs</Link> /</div>
      <div className="page-head"><h1>Nouveau <strong>joueur</strong></h1></div>
      <JoueurForm equipe={equipe} blobEnabled={isBlobConfigured()} />
    </>
  );
}
