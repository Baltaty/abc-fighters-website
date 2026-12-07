import type { Metadata } from "next";
import Link from "next/link";
import { PageEspace } from "@/components/espace/PageEspace";
import { ReinitialiserForm } from "@/components/espace/ConnexionForm";
import { compteDuJeton } from "@/lib/espace/session";

export const metadata: Metadata = { title: "Nouveau mot de passe - Mon espace ABC Academy" };

export default async function ReinitialiserPage({ searchParams }: { searchParams: Promise<{ jeton?: string }> }) {
  const { jeton = "" } = await searchParams;
  const compte = jeton ? await compteDuJeton(jeton) : null;
  return (
    <PageEspace titre="Nouveau" accent="mot de passe">
      {compte ? (
        <ReinitialiserForm jeton={jeton} />
      ) : (
        <p className="site-form__alerte">Ce lien a expiré ou a déjà servi. <Link href="/espace/mot-de-passe-oublie">Demandez-en un nouveau</Link>.</p>
      )}
    </PageEspace>
  );
}
