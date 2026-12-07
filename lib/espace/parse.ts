import { categoriePour, type CategorieAcademy, type Seances } from "@/lib/academy";
import { passParId } from "@/lib/abonnements";
import { MIN_MDP, SEXES, NIVEAUX, TAILLES } from "./constantes";

export { SEXES, NIVEAUX, TAILLES };

export type Erreurs = Record<string, string>;
export type Lu<T> = { ok: true; data: T } | { ok: false; errors: Erreurs };

export const TYPES_DOCUMENT = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
export const MAX_DOCUMENT = 4 * 1024 * 1024;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

class Lecteur {
  errors: Erreurs = {};
  constructor(private fd: FormData) {}
  brut(k: string) {
    const v = this.fd.get(k);
    return typeof v === "string" ? v.trim() : "";
  }
  requis(k: string, msg: string, max = 200) {
    const v = this.brut(k).slice(0, max);
    if (!v) this.errors[k] = msg;
    return v;
  }
  option(k: string, max = 200) {
    return this.brut(k).slice(0, max) || null;
  }
  choix<T extends string>(k: string, valeurs: readonly T[], msg: string): T {
    const v = this.brut(k);
    if (!valeurs.includes(v as T)) this.errors[k] = msg;
    return v as T;
  }
  email(k: string) {
    const v = this.brut(k).toLowerCase();
    if (!EMAIL.test(v) || v.length > 200) this.errors[k] = "Adresse e-mail invalide.";
    return v;
  }
  ouiNon(k: string, msg: string) {
    const v = this.brut(k);
    if (v !== "oui" && v !== "non") this.errors[k] = msg;
    return v === "oui";
  }
  fichier(k: string): File | null {
    const f = this.fd.get(k);
    if (!(f instanceof File) || f.size === 0) return null;
    if (!TYPES_DOCUMENT.includes(f.type)) this.errors[k] = "Format accepté : photo (JPG, PNG, WebP) ou PDF.";
    else if (f.size > MAX_DOCUMENT) this.errors[k] = "Fichier trop lourd (4 Mo maximum).";
    return f;
  }
}

export function ageLe(dateNaissance: string, jour: Date) {
  const [a, m, j] = dateNaissance.split("-").map(Number);
  let age = jour.getUTCFullYear() - a;
  if (jour.getUTCMonth() + 1 < m || (jour.getUTCMonth() + 1 === m && jour.getUTCDate() < j)) age--;
  return age;
}

export type InscriptionLue = {
  joueur: {
    nomJoueur: string; dateNaissance: string; nationalite: string; sexe: string; commune: string; etablissement: string;
    ancienClub: string | null; niveau: string; tailleMaillot: string; contact: string; email: string;
    responsableNom: string | null; responsableLien: string | null; responsableTelephone: string | null;
    autorisationCompetition: boolean; autorisationMedicale: boolean; droitImage: boolean;
    categorie: CategorieAcademy; seances: Seances;
  };
  compte: { email: string; nom: string; telephone: string; motDePasse: string } | null;
  fichiers: { identite: File | null; liberation: File | null };
};

// Formulaire d'inscription ABC Academy. `avecCompte` : le visiteur n'est pas connecté et crée son compte.
export function lireInscription(fd: FormData, avecCompte: boolean, aujourdhui = new Date()): Lu<InscriptionLue> {
  const l = new Lecteur(fd);
  const nomJoueur = l.requis("nomJoueur", "Le nom du joueur est obligatoire.");
  const dateNaissance = l.brut("dateNaissance");
  let categorie: CategorieAcademy | null = null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateNaissance) || Number.isNaN(Date.parse(dateNaissance))) {
    l.errors.dateNaissance = "La date de naissance est obligatoire.";
  } else {
    categorie = categoriePour(dateNaissance);
    if (!categorie) l.errors.dateNaissance = "L'Academy accueille les joueurs de 6 à 21 ans (selon l'année de naissance).";
  }
  const mineur = !l.errors.dateNaissance && ageLe(dateNaissance, aujourdhui) < 18;

  const joueur = {
    nomJoueur,
    dateNaissance,
    nationalite: l.requis("nationalite", "La nationalité est obligatoire."),
    sexe: l.choix("sexe", SEXES, "Choisissez le sexe."),
    commune: l.requis("commune", "La commune est obligatoire."),
    etablissement: l.requis("etablissement", "L'établissement scolaire est obligatoire."),
    ancienClub: l.option("ancienClub"),
    niveau: l.choix("niveau", NIVEAUX, "Choisissez le niveau."),
    tailleMaillot: l.choix("tailleMaillot", TAILLES, "Choisissez la taille de maillot."),
    contact: l.requis("contact", "Le contact WhatsApp ou téléphone est obligatoire.", 40),
    email: l.email("email"),
    responsableNom: mineur ? l.requis("responsableNom", "Obligatoire pour un joueur mineur.") : l.option("responsableNom"),
    responsableLien: mineur ? l.requis("responsableLien", "Obligatoire pour un joueur mineur.") : l.option("responsableLien"),
    responsableTelephone: mineur ? l.requis("responsableTelephone", "Obligatoire pour un joueur mineur.", 40) : l.option("responsableTelephone", 40),
    autorisationCompetition: l.ouiNon("autorisationCompetition", "Répondez à cette autorisation."),
    autorisationMedicale: l.ouiNon("autorisationMedicale", "Répondez à cette autorisation."),
    droitImage: l.ouiNon("droitImage", "Répondez à cette autorisation."),
    categorie: categorie ?? "poussins",
    seances: (categorie === "espoirs" ? 1 : l.brut("seances") === "2" ? 2 : 1) as Seances,
  };

  let compte: InscriptionLue["compte"] = null;
  if (avecCompte) {
    const motDePasse = l.brut("motDePasse");
    if (motDePasse.length < MIN_MDP) l.errors.motDePasse = `Au moins ${MIN_MDP} caractères.`;
    else if (motDePasse !== l.brut("motDePasse2")) l.errors.motDePasse2 = "Les deux mots de passe ne correspondent pas.";
    compte = {
      email: joueur.email,
      nom: (mineur ? joueur.responsableNom : null) || joueur.nomJoueur,
      telephone: (mineur ? joueur.responsableTelephone : null) || joueur.contact,
      motDePasse,
    };
  }

  const fichiers = { identite: l.fichier("pieceIdentite"), liberation: l.fichier("lettreLiberation") };
  if (Object.keys(l.errors).length) return { ok: false, errors: l.errors };
  return { ok: true, data: { joueur: { ...joueur, categorie: categorie! }, compte, fichiers } };
}

export type AbonnementLu = { pass: string; prenom: string; nom: string; email: string; telephone: string; tailleTshirt: string | null };

export function lireAbonnement(fd: FormData): Lu<AbonnementLu> {
  const l = new Lecteur(fd);
  const pass = l.brut("pass");
  if (!passParId(pass)) l.errors.pass = "Choisissez un pass.";
  const taille = l.brut("tailleTshirt");
  if (taille && !TAILLES.includes(taille as (typeof TAILLES)[number])) l.errors.tailleTshirt = "Taille inconnue.";
  const data = {
    pass,
    prenom: l.requis("prenom", "Le prénom est obligatoire."),
    nom: l.requis("nom", "Le nom est obligatoire."),
    email: l.email("email"),
    telephone: l.requis("telephone", "Le téléphone est obligatoire.", 40),
    tailleTshirt: taille || null,
  };
  return Object.keys(l.errors).length ? { ok: false, errors: l.errors } : { ok: true, data };
}
