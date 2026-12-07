import type { Metadata } from "next";
import Link from "next/link";
import { PageEspace } from "@/components/espace/PageEspace";
import { MessagePaiement } from "@/components/espace/MessagePaiement";
import { exigerCompte } from "@/lib/espace/session";
import { inscriptionsDuCompte } from "@/lib/espace/inscriptions";
import { deconnexionAction, payerInscriptionAction, payerMensualiteAction } from "./actions";
import { formatFcfa, libelleMois, nomCategorie } from "@/lib/academy";

export const metadata: Metadata = { title: "Mon espace - ABC Academy" };

export default async function EspacePage({ searchParams }: { searchParams: Promise<{ paiement?: string; erreur?: string }> }) {
  const compte = await exigerCompte();
  const { paiement, erreur } = await searchParams;
  const inscriptions = await inscriptionsDuCompte(compte.id);
  const moisCourant = new Date().toISOString().slice(0, 7);

  return (
    <PageEspace titre="Mon" accent="espace">
      <div className="espace-tete">
        <p>Bonjour <strong>{compte.nom}</strong></p>
        <form action={deconnexionAction}><button type="submit" className="btn border">Se déconnecter</button></form>
      </div>
      <MessagePaiement etat={paiement} erreur={erreur} />

      {inscriptions.length === 0 && <p className="site-form__info">Aucune inscription pour le moment.</p>}

      {inscriptions.map((i) => {
        const dus = i.mois.filter((m) => !m.paye && m.mois <= moisCourant);
        return (
          <section key={i.id} className="espace-joueur">
            <div className="espace-joueur__tete">
              <div>
                <h2 className="espace-joueur__nom">{i.nomJoueur}</h2>
                <p className="academy-card__meta">
                  {nomCategorie(i.categorie)} · {i.categorie === "espoirs" ? "Espoirs" : `${i.seances} séance${i.seances > 1 ? "s" : ""} par semaine`} · saison {i.saison}
                </p>
              </div>
              <span className={`espace-statut espace-statut--${i.statut}`}>
                {i.statut === "inscrit" ? "Inscrit" : i.statut === "annule" ? "Annulé" : "En attente de paiement"}
              </span>
            </div>

            {i.statut === "en_attente_paiement" && i.paiementInitial && (
              <div className="espace-a-payer">
                <p>L&apos;inscription sera validée après le paiement des frais d&apos;inscription et de la première mensualité.</p>
                <form action={payerInscriptionAction}>
                  <input type="hidden" name="inscriptionId" value={i.id} />
                  <button type="submit" className="btn white arrow">Payer {formatFcfa(i.paiementInitial.montant)}</button>
                </form>
              </div>
            )}

            {i.statut === "inscrit" && (
              <>
                <p className="espace-resume">
                  Mensualité : <strong>{formatFcfa(i.mensualite)}</strong>
                  {dus.length > 0 ? <> · <span className="espace-du">{dus.length} mois à régler</span></> : " · à jour"}
                </p>
                <ul className="espace-mois">
                  {i.mois.map((m) => (
                    <li key={m.mois} className={m.paye ? "is-paye" : m.mois <= moisCourant ? "is-du" : ""}>
                      <span>{libelleMois(m.mois)}</span>
                      {m.paye ? (
                        <span className="espace-mois__ok">Payé</span>
                      ) : (
                        <form action={payerMensualiteAction}>
                          <input type="hidden" name="inscriptionId" value={i.id} />
                          <input type="hidden" name="mois" value={m.mois} />
                          <button type="submit" className="btn white">Payer</button>
                        </form>
                      )}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        );
      })}

      <div className="academy-cta">
        <Link href="/academy/inscription" className="btn white arrow">Inscrire un autre enfant</Link>
      </div>
    </PageEspace>
  );
}
