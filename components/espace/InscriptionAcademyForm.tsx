"use client";

import { useState } from "react";
import { Formulaire, Texte, Choix, OuiNon, Envoyer, Champ } from "./Formulaire";
import { inscrireAcademyAction } from "@/app/(site)/espace/actions";
import { categoriePour, montantInscription, nomCategorie, tarifs, formatFcfa } from "@/lib/academy";
import { SEXES, NIVEAUX, TAILLES } from "@/lib/espace/constantes";

// Réduit les photos dans le navigateur avant l'envoi (une photo de téléphone pèse souvent plusieurs Mo).
async function reduirePhotos(fd: FormData): Promise<FormData> {
  for (const nom of ["pieceIdentite", "lettreLiberation"]) {
    const f = fd.get(nom);
    if (!(f instanceof File) || !f.type.startsWith("image/") || f.size < 900_000) continue;
    try {
      const img = await createImageBitmap(f);
      const echelle = Math.min(1, 1800 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * echelle);
      canvas.height = Math.round(img.height * echelle);
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.82));
      if (blob) fd.set(nom, new File([blob], f.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" }));
    } catch {
      /* image illisible par le navigateur : envoyée telle quelle, le serveur décidera */
    }
  }
  return fd;
}

export function InscriptionAcademyForm({ connecte, emailCompte }: { connecte: boolean; emailCompte?: string }) {
  const [naissance, setNaissance] = useState("");
  const [seances, setSeances] = useState<1 | 2>(1);
  const categorie = naissance ? categoriePour(naissance) : null;
  const espoir = categorie === "espoirs";
  const age = naissance ? new Date().getFullYear() - Number(naissance.slice(0, 4)) : null;
  const mineur = age === null || age < 19;

  return (
    <Formulaire action={inscrireAcademyAction} preparer={reduirePhotos}>
      <h2 className="site-form__titre">Le joueur</h2>
      <div className="contact-form__row">
        <Texte nom="nomJoueur" label="Nom, prénom" requis autoComplete="off" />
        <Champ nom="dateNaissance" label="Date de naissance" requis>
          <input id="dateNaissance" name="dateNaissance" type="date" value={naissance} onChange={(e) => setNaissance(e.target.value)} />
        </Champ>
      </div>
      {naissance && (
        <p className={`site-form__info${categorie ? "" : " is-erreur"}`}>
          {categorie ? <>Catégorie : <strong>{nomCategorie(categorie)}</strong></> : "L'Academy accueille les joueurs de 6 à 21 ans (selon l'année de naissance)."}
        </p>
      )}
      <div className="contact-form__row">
        <Texte nom="nationalite" label="Nationalité" requis />
        <Choix nom="sexe" label="Sexe" options={SEXES} requis />
      </div>
      <div className="contact-form__row">
        <Texte nom="commune" label="Commune" requis />
        <Texte nom="etablissement" label="Établissement scolaire" requis />
      </div>
      <div className="contact-form__row">
        <Texte nom="ancienClub" label="Ancien club" aide="Laissez vide si le joueur n'a jamais été licencié." />
        <Choix nom="niveau" label="Niveau au basket" options={NIVEAUX} requis />
      </div>
      <div className="contact-form__row">
        <Choix nom="tailleMaillot" label="Taille de maillot" options={TAILLES} requis />
        <Texte nom="contact" label="Contact (WhatsApp / téléphone)" type="tel" requis />
      </div>
      <div className="contact-form__row">
        <Texte nom="email" label="E-mail" type="email" requis defaut={emailCompte}
          aide={connecte ? undefined : "Il servira aussi à vous connecter à votre espace."} />
        {!espoir && (
          <Champ nom="seances" label="Formule" requis>
            <select id="seances" name="seances" value={seances} onChange={(e) => setSeances(e.target.value === "2" ? 2 : 1)}>
              <option value="1">1 séance par semaine</option>
              <option value="2">2 séances par semaine</option>
            </select>
          </Champ>
        )}
      </div>

      {mineur && (
        <>
          <h2 className="site-form__titre">Responsable légal <small>(si le joueur est mineur)</small></h2>
          <div className="contact-form__row">
            <Texte nom="responsableNom" label="Nom, prénom" />
            <Texte nom="responsableLien" label="Lien avec le joueur" placeholder="Mère, père, tuteur…" />
          </div>
          <div className="contact-form__row">
            <Texte nom="responsableTelephone" label="Téléphone / WhatsApp" type="tel" />
          </div>
        </>
      )}

      <h2 className="site-form__titre">Documents <small>(facultatif)</small></h2>
      <div className="contact-form__row">
        <Champ nom="pieceIdentite" label="Pièce d'identité, carte scolaire ou extrait de naissance" aide="Photo ou PDF.">
          <input id="pieceIdentite" name="pieceIdentite" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" />
        </Champ>
        <Champ nom="lettreLiberation" label="Lettre de libération" aide="Pour un joueur venant d'un autre club.">
          <input id="lettreLiberation" name="lettreLiberation" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" />
        </Champ>
      </div>

      <h2 className="site-form__titre">Autorisations</h2>
      <OuiNon nom="autorisationCompetition" question="J'autorise le joueur à participer aux entraînements et compétitions du Championnat Ivoirien." />
      <OuiNon nom="autorisationMedicale" question="J'autorise l'encadrement à prendre toutes les mesures nécessaires en cas d'urgence médicale." />
      <div className="site-form__texte">
        <p><strong>Droit à l&apos;image.</strong> L&apos;Abidjan Basketball Club peut photographier et filmer les joueurs pendant les
          entraînements et les compétitions, et utiliser ces images pour sa communication (réseaux sociaux, site, supports imprimés,
          présentations aux partenaires). Cette autorisation peut être retirée à tout moment par écrit.</p>
      </div>
      <OuiNon nom="droitImage" question="J'autorise le club à photographier et filmer le joueur et à utiliser son image comme décrit ci-dessus." />

      {!connecte && (
        <>
          <h2 className="site-form__titre">Votre espace</h2>
          <p className="site-form__aide">Créez votre mot de passe : votre espace vous permettra de suivre l&apos;inscription et de payer les mensualités.</p>
          <div className="contact-form__row">
            <Texte nom="motDePasse" label="Mot de passe" type="password" requis autoComplete="new-password" aide="8 caractères minimum." />
            <Texte nom="motDePasse2" label="Confirmer le mot de passe" type="password" requis autoComplete="new-password" />
          </div>
        </>
      )}

      <div className="site-form__total">
        {categorie ? (
          <>
            <p>
              Frais d&apos;inscription {formatFcfa(tarifs(categorie, seances).inscription)} + première mensualité {formatFcfa(tarifs(categorie, seances).mensualite)}
            </p>
            <p className="site-form__montant">Total à payer : <strong>{formatFcfa(montantInscription(categorie, seances))}</strong></p>
          </>
        ) : (
          <p>Le montant s&apos;affiche dès que la date de naissance est saisie.</p>
        )}
        <p className="site-form__aide">Paiement sécurisé par Paystack : Wave, Orange Money, carte bancaire…</p>
        <Envoyer enCoursLabel="Redirection vers le paiement…">Valider et payer</Envoyer>
      </div>
    </Formulaire>
  );
}
