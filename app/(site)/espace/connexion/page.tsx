import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PageEspace } from "@/components/espace/PageEspace";
import { ConnexionForm } from "@/components/espace/ConnexionForm";
import { compteConnecte } from "@/lib/espace/session";

export const metadata: Metadata = { title: "Connexion - Mon espace ABC Academy" };

export default async function ConnexionPage({ searchParams }: { searchParams: Promise<{ retour?: string }> }) {
  if (await compteConnecte()) redirect("/espace");
  const { retour } = await searchParams;
  return (
    <PageEspace titre="Mon" accent="espace">
      <p className="site-form__info">Suivez les inscriptions à l&apos;ABC Academy et réglez les mensualités.</p>
      <ConnexionForm retour={retour} />
      <p className="site-form__info">Pas encore de compte ? Il se crée lors de <Link href="/academy/inscription">l&apos;inscription d&apos;un enfant</Link>.</p>
    </PageEspace>
  );
}
