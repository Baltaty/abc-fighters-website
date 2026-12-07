import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/admin/Icon";
import { requireAdmin } from "@/lib/auth/session";
import { parseId } from "@/lib/admin/parse";
import { detailInscription, inscriptionsDuCompte } from "@/lib/espace/inscriptions";
import { formatFcfa, libelleMois, nomCategorie, montantInscription, type CategorieAcademy, type Seances } from "@/lib/academy";
import { especesAction } from "@/app/admin/actions";

export const metadata = { title: "Inscription ABC Academy" };

const oui = (b: boolean) => (b ? "Oui" : "Non");

export default async function InscriptionAdmin({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ erreur?: string; ok?: string }> }) {
  await requireAdmin();
  const id = parseId((await params).id);
  const d = id ? await detailInscription(id) : null;
  if (!d) notFound();
  const { erreur, ok } = await searchParams;
  const i = d.inscription;
  const suivi = (await inscriptionsDuCompte(i.compteId)).find((x) => x.id === i.id)!;

  const lignes: [string, React.ReactNode][] = [
    ["Date de naissance", new Date(i.dateNaissance).toLocaleDateString("fr-FR")],
    ["Catégorie", `${nomCategorie(i.categorie)}${i.categorie !== "espoirs" ? ` · ${i.seances} séance(s) par semaine` : ""}`],
    ["Sexe", i.sexe], ["Nationalité", i.nationalite], ["Commune", i.commune], ["Établissement", i.etablissement],
    ["Ancien club", i.ancienClub ?? "—"], ["Niveau", i.niveau], ["Taille de maillot", i.tailleMaillot],
    ["Contact", i.contact], ["E-mail", i.email],
    ["Responsable légal", i.responsableNom ? `${i.responsableNom} (${i.responsableLien ?? "?"}) · ${i.responsableTelephone ?? ""}` : "—"],
    ["Autorisation compétitions", oui(i.autorisationCompetition)], ["Autorisation urgence médicale", oui(i.autorisationMedicale)], ["Droit à l'image", oui(i.droitImage)],
    ["Compte", `${d.compte.nom} · ${d.compte.email} · ${d.compte.telephone}`],
  ];

  return (
    <>
      <Link href="/admin/academy" className="breadcrumb"><Icon name="arrow-left" />ABC Academy</Link>
      <div className="page-head">
        <h1>{i.nomJoueur}</h1>
        {i.statut === "inscrit" ? <span className="badge badge-live">Inscrit</span> : <span className="badge badge-draft">En attente de paiement</span>}
      </div>
      {erreur && <div className="alert alert-error" role="alert"><Icon name="close" />{erreur}</div>}
      {ok && <div className="alert alert-success" role="status"><Icon name="check" />Paiement en espèces enregistré.</div>}

      <div className="panel">
        <h2><Icon name="profile" />Fiche</h2>
        <dl className="fiche">
          {lignes.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
      </div>

      <div className="panel">
        <h2><Icon name="datasheet" />Documents</h2>
        {d.documents.length === 0 ? <p>Aucun document joint.</p> : (
          <ul>
            {d.documents.map((doc) => (
              <li key={doc.id}><a href={`/admin/academy/document/${doc.id}`} target="_blank" rel="noopener">{doc.type === "identite" ? "Pièce d'identité" : "Lettre de libération"}</a> ({doc.nomFichier})</li>
            ))}
          </ul>
        )}
      </div>

      <div className="panel">
        <h2><Icon name="ticket" />Mensualités</h2>
        {i.statut === "en_attente_paiement" ? (
          <form action={especesAction} className="inline-form">
            <input type="hidden" name="id" value={i.id} />
            <input type="hidden" name="quoi" value="inscription" />
            <p>Inscription non payée ({formatFcfa(montantInscription(i.categorie as CategorieAcademy, i.seances as Seances))}).</p>
            <button type="submit" className="btn btn-outline btn-small">Payée en espèces</button>
          </form>
        ) : (
          <table className="data">
            <thead><tr><th>Mois</th><th>Statut</th><th></th></tr></thead>
            <tbody>
              {suivi.mois.map((m) => (
                <tr key={m.mois}>
                  <td>{libelleMois(m.mois)}</td>
                  <td>{m.paye ? <span className="badge badge-live">Payé</span> : <span className="badge badge-draft">À payer · {formatFcfa(suivi.mensualite)}</span>}</td>
                  <td className="actions">
                    {!m.paye && (
                      <form action={especesAction}>
                        <input type="hidden" name="id" value={i.id} />
                        <input type="hidden" name="quoi" value={m.mois} />
                        <button type="submit" className="btn btn-small btn-outline">Payé en espèces</button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="panel">
        <h2><Icon name="checklist" />Historique des paiements</h2>
        <table className="data">
          <thead><tr><th>Date</th><th>Objet</th><th>Montant</th><th>Moyen</th><th>Statut</th><th>Référence</th></tr></thead>
          <tbody>
            {d.paiements.map((p) => (
              <tr key={p.id}>
                <td>{(p.payeLe ?? p.createdAt).toLocaleDateString("fr-FR")}</td>
                <td>{p.objet === "academy_inscription" ? "Inscription + 1er mois" : `Mensualité ${p.mois ? libelleMois(p.mois) : "(doublon)"}`}</td>
                <td className="num">{formatFcfa(p.montant)}</td>
                <td>{p.canal ?? "—"}</td>
                <td>{p.statut === "reussi" ? "Payé" : p.statut === "echoue" ? "Échoué" : "Non abouti"}</td>
                <td><small>{p.reference}</small></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
