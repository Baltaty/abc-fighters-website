import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { InscriptionAcademyForm } from "@/components/espace/InscriptionAcademyForm";
import { compteConnecte } from "@/lib/espace/session";

export const metadata: Metadata = { title: "Inscription ABC Academy - Abidjan Basketball Club" };

export default async function InscriptionAcademyPage() {
  const compte = await compteConnecte();
  return (
    <>
      <Header />
      <main className="page academy">
        <section className="pbb-block page-title alignstretch center-align">
          <h1 className="shadow-title">Inscription <strong>ABC Academy</strong></h1>
        </section>
        <div className="alignwide site-form-page">
          <Link href="/academy" className="site-retour">← L&apos;ABC Academy</Link>
          {compte ? (
            <p className="site-form__info">Connecté en tant que <strong>{compte.email}</strong>. L&apos;inscription sera ajoutée à <Link href="/espace">votre espace</Link>.</p>
          ) : (
            <p className="site-form__info">Déjà un compte ? <Link href="/espace/connexion?retour=/academy/inscription">Connectez-vous</Link> pour inscrire un autre enfant.</p>
          )}
          <InscriptionAcademyForm connecte={!!compte} emailCompte={compte?.email} />
        </div>
      </main>
      <Footer />
    </>
  );
}
