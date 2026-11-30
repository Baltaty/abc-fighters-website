import Link from "next/link";
import { requireAdmin } from "@/lib/auth/session";
import { isBlobConfigured } from "@/lib/storage";
import { getReglages } from "@/lib/content/repository";
import { JoueurForm } from "@/components/admin/JoueurForm";
import { EQUIPES, equipeInfo } from "@/lib/equipes";
import { isSaison } from "@/lib/saison";

export const metadata = { title: "Ajouter un joueur" };

export default async function NouveauJoueur({ searchParams }: { searchParams: Promise<{ equipe?: string; saison?: string }> }) {
  await requireAdmin();
  const params = await searchParams;
  const equipe = (equipeInfo(params.equipe) ?? EQUIPES[0]).value;
  const saison = params.saison && isSaison(params.saison) ? params.saison : (await getReglages()).saisonCourante;
  return (
    <>
      <div className="breadcrumb"><Link href={`/admin/joueurs?equipe=${equipe}&saison=${saison}`}>Effectifs</Link> /</div>
      <div className="page-head"><h1>Nouveau <strong>joueur</strong></h1></div>
      <JoueurForm equipe={equipe} saison={saison} blobEnabled={isBlobConfigured()} />
    </>
  );
}
