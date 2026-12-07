"use client";

import Link from "next/link";
import { Formulaire, Texte, Envoyer } from "./Formulaire";
import { connexionAction, motDePasseOublieAction, reinitialiserAction } from "@/app/(site)/espace/actions";

export function ConnexionForm({ retour }: { retour?: string }) {
  return (
    <Formulaire action={connexionAction}>
      <input type="hidden" name="retour" value={retour ?? "/espace"} />
      <Texte nom="email" label="E-mail" type="email" requis autoComplete="email" />
      <Texte nom="motDePasse" label="Mot de passe" type="password" requis autoComplete="current-password" />
      <div className="academy-cta">
        <Envoyer enCoursLabel="Connexion…">Se connecter</Envoyer>
        <Link href="/espace/mot-de-passe-oublie" className="site-lien">Mot de passe oublié ?</Link>
      </div>
    </Formulaire>
  );
}

export function MotDePasseOublieForm() {
  return (
    <Formulaire action={motDePasseOublieAction}>
      <Texte nom="email" label="E-mail de votre compte" type="email" requis autoComplete="email" />
      <div className="academy-cta"><Envoyer>Recevoir le lien</Envoyer></div>
    </Formulaire>
  );
}

export function ReinitialiserForm({ jeton }: { jeton: string }) {
  return (
    <Formulaire action={reinitialiserAction}>
      <input type="hidden" name="jeton" value={jeton} />
      <Texte nom="motDePasse" label="Nouveau mot de passe" type="password" requis autoComplete="new-password" aide="8 caractères minimum." />
      <Texte nom="motDePasse2" label="Confirmer le mot de passe" type="password" requis autoComplete="new-password" />
      <div className="academy-cta"><Envoyer>Enregistrer</Envoyer></div>
    </Formulaire>
  );
}
