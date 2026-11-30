import Link from "next/link";
import { Icon } from "@/components/admin/Icon";
import { requireAdmin } from "@/lib/auth/session";
import { getPartenaires } from "@/lib/content/repository";
import { MoveButtons } from "@/components/admin/MoveButtons";
import type { Partenaire } from "@/lib/db/schema";

export const metadata = { title: "Partenaires" };

function Liste({ items, vide }: { items: Partenaire[]; vide: string }) {
  if (items.length === 0) return <div className="empty"><Icon name="heart" /><p>{vide}</p></div>;
  return (
    <table className="data">
      <thead><tr><th style={{ width: 100 }}>Logo</th><th>Nom</th><th>Site web</th><th></th></tr></thead>
      <tbody>
        {items.map((p, i) => (
          <tr key={p.id}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <td><img className="thumb thumb-logo" src={p.logoUrl} alt="" /></td>
            <td><Link className="row-title" href={`/admin/partenaires/${p.id}`}>{p.nom}</Link></td>
            <td>{p.lien ? <a href={p.lien} target="_blank" rel="noopener">{p.lien.replace(/^https?:\/\//, "")}</a> : "—"}</td>
            <td className="actions">
              <MoveButtons kind="partenaire" id={p.id} first={i === 0} last={i === items.length - 1} />
              <Link className="btn btn-small btn-outline" href={`/admin/partenaires/${p.id}`}>Modifier</Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default async function PartenairesAdmin() {
  await requireAdmin();
  const [equipementiers, partenaires] = await Promise.all([getPartenaires("equipementier"), getPartenaires("partenaire")]);
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Nos <strong>partenaires</strong></h1>
          <p>Affichés sur la page Partenaires et dans le pied de page, dans cet ordre. L&apos;équipementier a sa propre ligne.</p>
        </div>
        <Link href="/admin/partenaires/nouveau" className="btn btn-primary"><Icon name="plus" />Ajouter un partenaire</Link>
      </div>
      <section className="panel">
        <div className="panel-head">
          <h2><Icon name="shirt" />Équipementier</h2>
          <Link href="/admin/partenaires/nouveau?type=equipementier" className="btn btn-small btn-outline"><Icon name="plus" />Ajouter</Link>
        </div>
        <div className="table-wrap"><Liste items={equipementiers} vide="Aucun équipementier." /></div>
      </section>
      <section className="panel">
        <h2><Icon name="heart" />Partenaires</h2>
        <div className="table-wrap"><Liste items={partenaires} vide="Aucun partenaire." /></div>
      </section>
    </>
  );
}
