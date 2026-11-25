import Link from "next/link";
import { Icon } from "@/components/admin/Icon";
import { requireAdmin } from "@/lib/auth/session";
import { getActualites } from "@/lib/content/repository";
import { formatDate } from "@/lib/admin/format";

export const metadata = { title: "Actualités" };

export default async function ActualitesAdmin() {
  await requireAdmin();
  const actus = await getActualites({ includeDrafts: true });
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Les <strong>actualités</strong></h1>
          <p>{actus.length} article{actus.length > 1 ? "s" : ""}. Les 3 plus récents apparaissent sur l&apos;accueil.</p>
        </div>
        <Link href="/admin/actualites/nouveau" className="btn btn-primary"><Icon name="plus" />Nouvelle actualité</Link>
      </div>
      <div className="table-wrap">
        {actus.length === 0 ? (
          <div className="empty"><Icon name="datasheet" /><p>Aucune actualité pour le moment.</p><Link href="/admin/actualites/nouveau" className="btn btn-primary"><Icon name="plus" />Écrire la première</Link></div>
        ) : (
          <table className="data">
            <thead><tr><th style={{ width: 72 }}></th><th>Titre</th><th>Catégorie</th><th>Statut</th><th>Date</th><th></th></tr></thead>
            <tbody>
              {actus.map((a) => (
                <tr key={a.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <td>{a.imageUrl ? <img className="thumb" src={a.imageUrl} alt="" /> : <span className="thumb" />}</td>
                  <td><Link className="row-title" href={`/admin/actualites/${a.id}`}>{a.titre}</Link></td>
                  <td>{a.categorie ?? "—"}</td>
                  <td>{a.publie ? <span className="badge badge-live">Publiée</span> : <span className="badge badge-draft">Brouillon</span>}</td>
                  <td className="num">{formatDate(a.date)}</td>
                  <td className="actions">
                    {a.publie && <a className="btn btn-small btn-ghost" href={`/actualites/${a.slug}`} target="_blank" rel="noopener"><Icon name="eye" />Voir</a>}
                    <Link className="btn btn-small btn-outline" href={`/admin/actualites/${a.id}`}>Modifier</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
