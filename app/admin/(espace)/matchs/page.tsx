import Link from "next/link";
import { Icon } from "@/components/admin/Icon";
import { requireAdmin } from "@/lib/auth/session";
import { getMatchsAdmin } from "@/lib/content/repository";
import { formatDateTime } from "@/lib/admin/format";

export const metadata = { title: "Matchs" };

export default async function MatchsAdmin() {
  await requireAdmin();
  const matchs = await getMatchsAdmin();
  const now = new Date();
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Les <strong>matchs</strong></h1>
          <p>Le match daté le plus proche alimente le compte à rebours de l&apos;accueil. Les matchs sans date apparaissent dans le calendrier avec « Date à confirmer ».</p>
        </div>
        <Link href="/admin/matchs/nouveau" className="btn btn-primary"><Icon name="plus" />Nouveau match</Link>
      </div>
      <div className="table-wrap">
        {matchs.length === 0 ? (
          <div className="empty"><Icon name="whistle" /><p>Aucun match.</p><Link href="/admin/matchs/nouveau" className="btn btn-primary"><Icon name="plus" />Ajouter un match</Link></div>
        ) : (
          <table className="data">
            <thead><tr><th>Affiche</th><th>Compétition</th><th style={{ width: 70 }}>Journée</th><th>Date</th><th>Lieu</th><th></th></tr></thead>
            <tbody>
              {matchs.map((m) => (
                <tr key={m.id}>
                  <td><Link className="row-title" href={`/admin/matchs/${m.id}`}>{m.domicile} vs {m.exterieur}</Link></td>
                  <td>{m.competition}</td>
                  <td className="num">{m.journee ? `J${m.journee}` : "—"}</td>
                  <td className="num">
                    {m.date ? (
                      <>
                        {formatDateTime(m.date)}{" "}
                        {m.date < now && <span className="badge badge-past">Passé</span>}
                      </>
                    ) : (
                      <span className="badge badge-draft">À confirmer</span>
                    )}
                  </td>
                  <td>{m.lieu ?? "—"}</td>
                  <td className="actions"><Link className="btn btn-small btn-outline" href={`/admin/matchs/${m.id}`}>Modifier</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
