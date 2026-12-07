"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import sharp from "sharp";
import { lireInscription, lireAbonnement, type Erreurs } from "@/lib/espace/parse";
import { creerInscription, creerPaiementMensualite, relancerPaiementInscription, type Document } from "@/lib/espace/inscriptions";
import { creerAbonne, abonneParToken } from "@/lib/espace/abonnes";
import { passParId } from "@/lib/abonnements";
import { authentifierCompte, changerMotDePasse, getCompteParEmail, EmailDejaUtilise, MIN_MDP } from "@/lib/espace/comptes";
import { compteConnecte, exigerCompte, fermerSession, ouvrirSession, jetonReinitialisation, compteDuJeton } from "@/lib/espace/session";
import { finaliserPaiement, destination } from "@/lib/espace/finaliser";
import { getPaiement } from "@/lib/espace/paiements";
import { initialiserPaiement, nouvelleReference, simulationActive } from "@/lib/paystack";
import { isLoginBlocked, recordLoginFailure, clearLoginFailures } from "@/lib/auth/throttle";
import { envoyerEmail } from "@/lib/email";
import { urlDuSite } from "@/lib/url";
import { getDb } from "@/lib/db";
import { paiements } from "@/lib/db/schema";
import type { Paiement } from "@/lib/db/schema";

export type EtatFormulaire = { errors?: Erreurs; message?: string; succes?: string } | undefined;

async function versPaystack(p: Paiement, metadata: Record<string, unknown>): Promise<never> {
  const site = await urlDuSite();
  const url = await initialiserPaiement({ email: p.email, montant: p.montant, reference: p.reference, callbackUrl: `${site}/paiement/retour`, metadata });
  redirect(url);
}

// Photos réduites et réencodées (retire aussi les métadonnées), PDF gardés tels quels.
async function preparerDocument(f: File, type: Document["type"]): Promise<Document> {
  const brut = Buffer.from(await f.arrayBuffer());
  if (f.type === "application/pdf") {
    if (brut.subarray(0, 5).toString() !== "%PDF-") throw new Error("Le fichier PDF est illisible.");
    return { type, nomFichier: f.name.slice(0, 120), contentType: "application/pdf", contenu: brut };
  }
  const jpeg = await sharp(brut).rotate().resize(2000, 2000, { fit: "inside", withoutEnlargement: true }).jpeg({ quality: 80 }).toBuffer();
  return { type, nomFichier: f.name.replace(/\.[^.]+$/, "").slice(0, 110) + ".jpg", contentType: "image/jpeg", contenu: jpeg };
}

export async function inscrireAcademyAction(_: EtatFormulaire, fd: FormData): Promise<EtatFormulaire> {
  const compte = await compteConnecte();
  const lu = lireInscription(fd, !compte);
  if (!lu.ok) return { errors: lu.errors, message: "Vérifiez les champs signalés." };

  let r: Awaited<ReturnType<typeof creerInscription>>;
  try {
    const documents: Document[] = [];
    if (lu.data.fichiers.identite) documents.push(await preparerDocument(lu.data.fichiers.identite, "identite"));
    if (lu.data.fichiers.liberation) documents.push(await preparerDocument(lu.data.fichiers.liberation, "liberation"));
    r = await creerInscription({ compteId: compte?.id, nouveauCompte: lu.data.compte ?? undefined, joueur: lu.data.joueur, documents });
  } catch (e) {
    if (e instanceof EmailDejaUtilise) return { errors: { email: e.message }, message: e.message };
    console.error("Inscription Academy", e);
    return { message: e instanceof Error && !/sharp|vips|database|relation/i.test(e.message) ? e.message : "L'inscription n'a pas pu être enregistrée. Réessayez." };
  }
  if (!compte) await ouvrirSession({ id: r.compteId, sessionVersion: 0 });
  try {
    await versPaystack(r.paiement, { objet: "Inscription ABC Academy", joueur: lu.data.joueur.nomJoueur });
  } catch (e) {
    if (isRedirect(e)) throw e;
    redirect("/espace?paiement=indisponible");
  }
  return undefined;
}

function isRedirect(e: unknown) {
  return typeof e === "object" && e !== null && "digest" in e && String((e as { digest: unknown }).digest).startsWith("NEXT_REDIRECT");
}

async function payer(creer: () => Promise<Paiement>, metadata: Record<string, unknown>) {
  let p: Paiement;
  try {
    p = await creer();
  } catch (e) {
    redirect(`/espace?erreur=${encodeURIComponent(e instanceof Error ? e.message : "Paiement impossible.")}`);
  }
  try {
    await versPaystack(p, metadata);
  } catch (e) {
    if (isRedirect(e)) throw e;
    redirect("/espace?paiement=indisponible");
  }
}

export async function payerInscriptionAction(fd: FormData) {
  const compte = await exigerCompte();
  const id = Number(fd.get("inscriptionId"));
  await payer(() => relancerPaiementInscription(compte.id, id), { objet: "Inscription ABC Academy" });
}

export async function payerMensualiteAction(fd: FormData) {
  const compte = await exigerCompte();
  const id = Number(fd.get("inscriptionId"));
  const mois = String(fd.get("mois") ?? "");
  await payer(() => creerPaiementMensualite(compte.id, id, mois), { objet: "Mensualité ABC Academy", mois });
}

// ——— Connexion ———

async function ipVisiteur() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "inconnue";
}

const retourSur = (v: FormDataEntryValue | null) => {
  const s = typeof v === "string" ? v : "";
  // Chemin interne uniquement : ni « //site.com » ni « /\site.com » (lus comme une autre adresse par les navigateurs).
  return /^\/(?![\/\\])[^\s\\]*$/.test(s) ? s : "/espace";
};

export async function connexionAction(_: EtatFormulaire, fd: FormData): Promise<EtatFormulaire> {
  const email = String(fd.get("email") ?? "").trim();
  const motDePasse = String(fd.get("motDePasse") ?? "");
  const cle = `espace:${email.toLowerCase()}`;
  const ip = await ipVisiteur();
  if (await isLoginBlocked(cle, ip)) return { message: "Trop de tentatives. Réessayez dans 15 minutes." };
  const compte = await authentifierCompte(email, motDePasse);
  if (!compte) {
    await recordLoginFailure(cle, ip);
    return { message: "E-mail ou mot de passe incorrect." };
  }
  await clearLoginFailures(cle);
  await ouvrirSession(compte);
  redirect(retourSur(fd.get("retour")));
}

export async function deconnexionAction() {
  await fermerSession();
  redirect("/espace/connexion");
}

export async function motDePasseOublieAction(_: EtatFormulaire, fd: FormData): Promise<EtatFormulaire> {
  const email = String(fd.get("email") ?? "").trim();
  const compte = email ? await getCompteParEmail(email) : null;
  if (compte) {
    const lien = `${await urlDuSite()}/espace/reinitialiser?jeton=${encodeURIComponent(jetonReinitialisation(compte))}`;
    await envoyerEmail({
      to: compte.email,
      sujet: "Réinitialiser votre mot de passe ABC Academy",
      lignes: [`Bonjour ${compte.nom},`, "Pour choisir un nouveau mot de passe, utilisez le lien ci-dessous. Il est valable une heure."],
      lien: { texte: "Choisir un nouveau mot de passe", url: lien },
    });
  }
  // Même réponse que le compte existe ou non.
  return { succes: "Si un compte existe avec cet e-mail, un lien de réinitialisation vient d'y être envoyé." };
}

export async function reinitialiserAction(_: EtatFormulaire, fd: FormData): Promise<EtatFormulaire> {
  const compte = await compteDuJeton(String(fd.get("jeton") ?? ""));
  if (!compte) return { message: "Ce lien a expiré ou a déjà servi. Demandez-en un nouveau." };
  const mdp = String(fd.get("motDePasse") ?? "");
  if (mdp.length < MIN_MDP) return { errors: { motDePasse: `Au moins ${MIN_MDP} caractères.` } };
  if (mdp !== String(fd.get("motDePasse2") ?? "")) return { errors: { motDePasse2: "Les deux mots de passe ne correspondent pas." } };
  const maj = await changerMotDePasse(compte.id, mdp);
  await ouvrirSession(maj);
  redirect("/espace");
}

// ——— Abonnements ———

export async function souscrireAction(_: EtatFormulaire, fd: FormData): Promise<EtatFormulaire> {
  const lu = lireAbonnement(fd);
  if (!lu.ok) return { errors: lu.errors, message: "Vérifiez les champs signalés." };
  let r: Awaited<ReturnType<typeof creerAbonne>>;
  try {
    r = await creerAbonne(lu.data);
  } catch (e) {
    console.error("Abonnement", e);
    return { message: "L'abonnement n'a pas pu être enregistré. Réessayez." };
  }
  try {
    await versPaystack(r.paiement, { objet: "Abonnement ABC", pass: lu.data.pass });
  } catch (e) {
    if (isRedirect(e)) throw e;
    return { message: e instanceof Error ? e.message : "Le paiement n'a pas pu démarrer." };
  }
  return undefined;
}

// Abonné revenu sans avoir payé : nouvelle tentative depuis sa carte.
export async function repayerAbonnementAction(fd: FormData) {
  const a = await abonneParToken(String(fd.get("token") ?? ""));
  if (!a || a.statut !== "en_attente_paiement") redirect("/abonnement");
  const pass = passParId(a.pass);
  if (!pass) redirect("/abonnement");
  const [p] = await getDb()
    .insert(paiements)
    .values({ reference: nouvelleReference("ABO"), objet: "abonnement", montant: pass.prix, email: a.email, abonneId: a.id })
    .returning();
  try {
    await versPaystack(p, { objet: "Abonnement ABC", pass: a.pass });
  } catch (e) {
    if (isRedirect(e)) throw e;
    redirect(`/abonnement/carte/${a.carteToken}?paiement=indisponible`);
  }
}

// ——— Simulation (développement, sans clé Paystack) ———

export async function simulerPaiementAction(fd: FormData) {
  if (!simulationActive()) redirect("/");
  const reference = String(fd.get("reference") ?? "");
  const p = await getPaiement(reference);
  if (!p) redirect("/");
  const reussi = fd.get("resultat") === "reussi";
  await finaliserPaiement(reference, { statut: reussi ? "reussi" : "echoue", montant: p.montant, devise: "XOF", canal: "simulation", payeLe: new Date(), brut: { simulation: true } });
  redirect(await destination(p, reussi ? "ok" : "echec"));
}
