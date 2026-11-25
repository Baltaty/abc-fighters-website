import Link from "next/link";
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
          <h1>Matchs</h1>
          <p>Le match le plus proche alimente le compte à rebours de l&apos;accueil ; tous apparaissent dans le calendrier.</p>
        </div>
        <Link href="/admin/matchs/nouveau" className="btn btn-primary">Nouveau match</Link>
      </div>
      <div className="table-wrap">
        {matchs.length === 0 ? (
          <div className="empty"><p>Aucun match.</p><Link href="/admin/matchs/nouveau" className="btn btn-primary">Ajouter un match</Link></div>
        ) : (
          <table className="data">
            <thead><tr><th>Affiche</th><th>Compétition</th><th>Date</th><th>Lieu</th><th></th></tr></thead>
            <tbody>
              {matchs.map((m) => (
                <tr key={m.id}>
                  <td><Link className="row-title" href={`/admin/matchs/${m.id}`}>{m.domicile} vs {m.exterieur}</Link></td>
                  <td>{m.competition}</td>
                  <td className="num">
                    {formatDateTime(m.date)}{" "}
                    {m.date < now && <span className="badge badge-past">Passé</span>}
                  </td>
                  <td>{m.lieu ?? "—"}</td>
                  <td className="actions"><Link className="btn btn-small" href={`/admin/matchs/${m.id}`}>Modifier</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
