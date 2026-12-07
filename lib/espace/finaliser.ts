import "server-only";
import { confirmerPaiement, getPaiement, type Confirmation } from "./paiements";
import { abonneParId } from "./abonnes";
import { detailInscription } from "./inscriptions";
import { envoyerEmail } from "@/lib/email";
import { urlDuSite } from "@/lib/url";
import { passParId } from "@/lib/abonnements";
import { formatFcfa, libelleMois, nomCategorie } from "@/lib/academy";
import { simulationActive, verifierPaiement, type TransactionPaystack } from "@/lib/paystack";
import type { Paiement } from "@/lib/db/schema";

// Où renvoyer le visiteur après un paiement.
export async function destination(p: Paiement, etat: "ok" | "echec" | "attente") {
  if (p.objet === "abonnement" && p.abonneId) {
    const a = await abonneParId(p.abonneId);
    if (a) return etat === "ok" ? `/abonnement/carte/${a.carteToken}?bienvenue=1` : `/abonnement/souscrire?pass=${a.pass}&paiement=${etat}`;
  }
  return `/espace?paiement=${etat}`;
}

async function notifier(c: Extract<Confirmation, { ok: true }>) {
  const p = c.paiement;
  const site = await urlDuSite();
  if (p.objet === "abonnement" && p.abonneId) {
    const a = await abonneParId(p.abonneId);
    if (!a) return;
    await envoyerEmail({
      to: a.email,
      sujet: `Bienvenue dans le Fight Club : votre carte Membre ${passParId(a.pass)?.nom ?? ""}`,
      lignes: [
        `Bonjour ${a.prenom},`,
        `Merci pour votre soutien ! Votre paiement de ${formatFcfa(p.montant)} est confirmé et votre abonnement ${passParId(a.pass)?.nom ?? ""} est actif (n° ${a.numero}).`,
        "Votre carte de membre virtuelle est disponible ici, vous pouvez la télécharger ou la présenter depuis votre téléphone.",
      ],
      lien: { texte: "Voir ma carte de membre", url: `${site}/abonnement/carte/${a.carteToken}` },
    });
    return;
  }
  if (p.inscriptionId) {
    const d = await detailInscription(p.inscriptionId);
    if (!d) return;
    const i = d.inscription;
    const lignes =
      p.objet === "academy_inscription"
        ? [
            `Bonjour ${d.compte.nom},`,
            `L'inscription de ${i.nomJoueur} à l'ABC Academy (catégorie ${nomCategorie(i.categorie)}) est confirmée. Paiement reçu : ${formatFcfa(p.montant)}.`,
            "Pensez à apporter une photo d'identité lors du premier entraînement. Les mensualités suivantes se règlent depuis votre espace.",
          ]
        : [
            `Bonjour ${d.compte.nom},`,
            `Nous avons bien reçu la mensualité de ${p.mois ? libelleMois(p.mois) : ""} pour ${i.nomJoueur} : ${formatFcfa(p.montant)}. Merci !`,
          ];
    await envoyerEmail({ to: d.compte.email, sujet: p.objet === "academy_inscription" ? "Inscription ABC Academy confirmée" : "Mensualité ABC Academy reçue", lignes, lien: { texte: "Mon espace", url: `${site}/espace` } });
  }
}

// Enregistre le résultat d'un paiement puis prévient la personne (une seule fois).
export async function finaliserPaiement(reference: string, tx: TransactionPaystack): Promise<Confirmation> {
  const c = await confirmerPaiement(reference, tx);
  if (c.ok && c.nouveau) await notifier(c);
  return c;
}

// Retour du navigateur après Paystack : on revérifie auprès de Paystack, jamais sur la seule foi de l'URL.
export async function traiterRetour(reference: string): Promise<string> {
  const p = await getPaiement(reference);
  if (!p) return "/espace?paiement=echec";
  if (p.statut === "reussi") return destination(p, "ok");
  if (simulationActive()) return destination(p, "attente");
  const tx = await verifierPaiement(reference).catch((e) => {
    console.error("Vérification Paystack", reference, e);
    return null;
  });
  if (!tx) return destination(p, "attente");
  const c = await finaliserPaiement(reference, tx);
  return destination(p, c.ok ? "ok" : tx.statut === "en_attente" ? "attente" : "echec");
}
