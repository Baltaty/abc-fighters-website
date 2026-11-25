import Link from "next/link";
import { Icon } from "@/components/admin/Icon";
import { requireAdmin } from "@/lib/auth/session";
import { getPartenaires } from "@/lib/content/repository";
import { MoveButtons } from "@/components/admin/MoveButtons";

export const metadata = { title: "Partenaires" };

export default async function PartenairesAdmin() {
  await requireAdmin();
  const partenaires = await getPartenaires();
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Nos <strong>partenaires</strong></h1>
          <p>Affichés sur la page Partenaires et dans le bandeau du pied de page, dans cet ordre.</p>
        </div>
        <Link href="/admin/partenaires/nouveau" className="btn btn-primary"><Icon name="plus" />Ajouter un partenaire</Link>
      </div>
      <div className="table-wrap">
        {partenaires.length === 0 ? <div className="empty"><Icon name="heart" /><p>Aucun partenaire.</p></div> : (
          <table className="data">
            <thead><tr><th style={{ width: 100 }}>Logo</th><th>Nom</th><th>Site web</th><th></th></tr></thead>
            <tbody>
              {partenaires.map((p, i) => (
                <tr key={p.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <td><img className="thumb thumb-logo" src={p.logoUrl} alt="" /></td>
                  <td><Link className="row-title" href={`/admin/partenaires/${p.id}`}>{p.nom}</Link></td>
                  <td>{p.lien ? <a href={p.lien} target="_blank" rel="noopener">{p.lien.replace(/^https?:\/\//, "")}</a> : "—"}</td>
                  <td className="actions">
                    <MoveButtons kind="partenaire" id={p.id} first={i === 0} last={i === partenaires.length - 1} />
                    <Link className="btn btn-small btn-outline" href={`/admin/partenaires/${p.id}`}>Modifier</Link>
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
