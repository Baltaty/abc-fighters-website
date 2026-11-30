import Link from "next/link";
import { Icon } from "@/components/admin/Icon";
import { requireAdmin } from "@/lib/auth/session";
import { getLegendes } from "@/lib/content/repository";
import { MoveButtons } from "@/components/admin/MoveButtons";

export const metadata = { title: "Hall of Fame" };

export default async function HallOfFameAdmin() {
  await requireAdmin();
  const legendes = await getLegendes();
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Hall of <strong>Fame</strong></h1>
          <p>Les légendes du club, affichées dans cet ordre sur la page <a href="/histoire" target="_blank" rel="noopener">Histoire</a>. La section reste masquée tant qu&apos;elle est vide.</p>
        </div>
        <Link href="/admin/hall-of-fame/nouveau" className="btn btn-primary"><Icon name="plus" />Ajouter une légende</Link>
      </div>
      <div className="table-wrap">
        {legendes.length === 0 ? (
          <div className="empty">
            <Icon name="spark" />
            <p>Aucune légende pour le moment.</p>
            <Link href="/admin/hall-of-fame/nouveau" className="btn btn-primary"><Icon name="plus" />Ajouter la première</Link>
          </div>
        ) : (
          <table className="data">
            <thead><tr><th style={{ width: 64 }}></th><th>Nom</th><th>Années</th><th>Rôle ou distinction</th><th></th></tr></thead>
            <tbody>
              {legendes.map((l, i) => (
                <tr key={l.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <td>{l.photoUrl ? <img className="thumb thumb-square" src={l.photoUrl} alt="" /> : <span className="thumb thumb-square" />}</td>
                  <td><Link className="row-title" href={`/admin/hall-of-fame/${l.id}`}>{l.nom}</Link></td>
                  <td>{l.periode ?? "—"}</td>
                  <td>{l.titre ?? "—"}</td>
                  <td className="actions">
                    <MoveButtons kind="legende" id={l.id} first={i === 0} last={i === legendes.length - 1} />
                    <Link className="btn btn-small btn-outline" href={`/admin/hall-of-fame/${l.id}`}>Modifier</Link>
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
