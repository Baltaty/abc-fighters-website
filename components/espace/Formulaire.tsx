"use client";

import { createContext, startTransition, useActionState, useContext } from "react";
import type { EtatFormulaire } from "@/app/(site)/espace/actions";

const Erreurs = createContext<Record<string, string>>({});
const EnCours = createContext(false);
export const useErreur = (nom: string) => useContext(Erreurs)[nom];
export const useEnCours = () => useContext(EnCours);

type Props = {
  action: (etat: EtatFormulaire, fd: FormData) => Promise<EtatFormulaire>;
  children: React.ReactNode;
  // Permet de transformer les données avant l'envoi (ex. réduire les photos).
  preparer?: (fd: FormData) => Promise<FormData>;
};

export function Formulaire({ action, children, preparer }: Props) {
  const [etat, envoyer, enCours] = useActionState(action, undefined);

  // On envoie nous-mêmes : sinon React vide le formulaire, et la saisie serait perdue en cas d'erreur.
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    let fd = new FormData(e.currentTarget);
    if (preparer) fd = await preparer(fd);
    startTransition(() => envoyer(fd));
  }

  return (
    <form className="contact-form site-form" onSubmit={onSubmit} noValidate>
      {etat?.message && <p className="site-form__alerte" role="alert">{etat.message}</p>}
      {etat?.succes && <p className="site-form__succes" role="status">{etat.succes}</p>}
      <EnCours.Provider value={enCours}>
        <Erreurs.Provider value={etat?.errors ?? {}}>{children}</Erreurs.Provider>
      </EnCours.Provider>
    </form>
  );
}

export function Champ({ nom, label, aide, requis, children }: { nom: string; label: string; aide?: string; requis?: boolean; children: React.ReactNode }) {
  const erreur = useErreur(nom);
  return (
    <div className={`contact-form__field${erreur ? " has-error" : ""}`}>
      <label htmlFor={nom}>{label}{requis && <span aria-hidden="true"> *</span>}</label>
      {children}
      {aide && !erreur && <p className="site-form__aide">{aide}</p>}
      {erreur && <p className="contact-form__error" id={`${nom}-erreur`}>{erreur}</p>}
    </div>
  );
}

export function Texte({ nom, label, type = "text", requis, aide, defaut, ...rest }: {
  nom: string; label: string; type?: string; requis?: boolean; aide?: string; defaut?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name" | "type" | "defaultValue">) {
  const erreur = useErreur(nom);
  return (
    <Champ nom={nom} label={label} requis={requis} aide={aide}>
      <input id={nom} name={nom} type={type} defaultValue={defaut} aria-invalid={!!erreur} aria-describedby={erreur ? `${nom}-erreur` : undefined} {...rest} />
    </Champ>
  );
}

export function Choix({ nom, label, options, requis, aide, defaut, onChange }: {
  nom: string; label: string; options: readonly (string | { value: string; label: string })[]; requis?: boolean; aide?: string; defaut?: string;
  onChange?: (v: string) => void;
}) {
  const erreur = useErreur(nom);
  return (
    <Champ nom={nom} label={label} requis={requis} aide={aide}>
      <select id={nom} name={nom} defaultValue={defaut ?? ""} aria-invalid={!!erreur} onChange={(e) => onChange?.(e.target.value)}>
        <option value="" disabled>Choisir…</option>
        {options.map((o) => {
          const v = typeof o === "string" ? { value: o, label: o } : o;
          return <option key={v.value} value={v.value}>{v.label}</option>;
        })}
      </select>
    </Champ>
  );
}

export function OuiNon({ nom, question }: { nom: string; question: string }) {
  const erreur = useErreur(nom);
  return (
    <fieldset className={`site-form__ouinon${erreur ? " has-error" : ""}`}>
      <legend>{question} <span aria-hidden="true">*</span></legend>
      <label><input type="radio" name={nom} value="oui" /> Oui, j&apos;autorise</label>
      <label><input type="radio" name={nom} value="non" /> Non, je n&apos;autorise pas</label>
      {erreur && <p className="contact-form__error">{erreur}</p>}
    </fieldset>
  );
}

export function Envoyer({ children, enCoursLabel = "Envoi…" }: { children: React.ReactNode; enCoursLabel?: string }) {
  const enCours = useEnCours();
  return (
    <button type="submit" className="btn white arrow" disabled={enCours}>
      {enCours ? enCoursLabel : children}
    </button>
  );
}
