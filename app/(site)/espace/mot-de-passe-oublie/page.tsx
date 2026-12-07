import type { Metadata } from "next";
import Link from "next/link";
import { PageEspace } from "@/components/espace/PageEspace";
import { MotDePasseOublieForm } from "@/components/espace/ConnexionForm";

export const metadata: Metadata = { title: "Mot de passe oublié - Mon espace ABC Academy" };

export default function MotDePasseOubliePage() {
  return (
    <PageEspace titre="Mot de passe" accent="oublié">
      <Link href="/espace/connexion" className="site-retour">← Connexion</Link>
      <p className="site-form__info">Indiquez l&apos;e-mail de votre compte : nous vous enverrons un lien pour choisir un nouveau mot de passe.</p>
      <MotDePasseOublieForm />
    </PageEspace>
  );
}
