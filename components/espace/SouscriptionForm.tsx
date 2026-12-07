"use client";

import { useState } from "react";
import { Formulaire, Texte, Choix, Envoyer, Champ } from "./Formulaire";
import { souscrireAction } from "@/app/(site)/espace/actions";
import { PASS, passParId } from "@/lib/abonnements";
import { formatFcfa } from "@/lib/academy";
import { TAILLES } from "@/lib/espace/constantes";

export function SouscriptionForm({ passInitial }: { passInitial?: string }) {
  const [passId, setPassId] = useState(passParId(passInitial ?? "")?.id ?? "");
  const pass = passParId(passId);

  return (
    <Formulaire action={souscrireAction}>
      <Champ nom="pass" label="Votre pass" requis>
        <select id="pass" name="pass" value={passId} onChange={(e) => setPassId(e.target.value as typeof passId)}>
          <option value="" disabled>Choisir…</option>
          {PASS.map((p) => <option key={p.id} value={p.id}>Membre {p.nom} : {formatFcfa(p.prix)}</option>)}
        </select>
      </Champ>
      {pass && (
        <ul className="site-form__avantages" style={{ "--pass": pass.couleur } as React.CSSProperties}>
          {pass.avantages.map((a) => <li key={a}>{a}</li>)}
        </ul>
      )}
      <div className="contact-form__row">
        <Texte nom="prenom" label="Prénom" requis autoComplete="given-name" />
        <Texte nom="nom" label="Nom" requis autoComplete="family-name" />
      </div>
      <div className="contact-form__row">
        <Texte nom="email" label="E-mail" type="email" requis autoComplete="email" aide="Votre carte de membre y sera envoyée." />
        <Texte nom="telephone" label="Téléphone / WhatsApp" type="tel" requis autoComplete="tel" />
      </div>
      <div className="contact-form__row">
        <Choix nom="tailleTshirt" label="Taille de t-shirt" options={TAILLES} aide="Pour les goodies inclus dans votre pass." />
      </div>
      <div className="site-form__total">
        <p className="site-form__montant">Total à payer : <strong>{pass ? formatFcfa(pass.prix) : "choisissez un pass"}</strong></p>
        <p className="site-form__aide">Paiement sécurisé par Paystack : Wave, Orange Money, carte bancaire…</p>
        <Envoyer enCoursLabel="Redirection vers le paiement…">Valider et payer</Envoyer>
      </div>
    </Formulaire>
  );
}
