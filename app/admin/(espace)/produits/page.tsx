import Link from "next/link";
import { Icon } from "@/components/admin/Icon";
import { requireAdmin } from "@/lib/auth/session";
import { getProduits } from "@/lib/content/repository";
import { MoveButtons } from "@/components/admin/MoveButtons";

export const metadata = { title: "Boutique" };

export default async function ProduitsAdmin() {
  await requireAdmin();
  const produits = await getProduits();
  return (
    <>
      <div className="page-head">
        <div>
          <h1>La <strong>boutique</strong></h1>
          <p>Les produits du carrousel « Boutique officielle » de l&apos;accueil.</p>
        </div>
        <Link href="/admin/produits/nouveau" className="btn btn-primary"><Icon name="plus" />Ajouter un produit</Link>
      </div>
      <div className="table-wrap">
        {produits.length === 0 ? <div className="empty"><Icon name="shirt" /><p>Aucun produit.</p></div> : (
          <table className="data">
            <thead><tr><th style={{ width: 72 }}></th><th>Produit</th><th>Étiquettes</th><th></th></tr></thead>
            <tbody>
              {produits.map((p, i) => (
                <tr key={p.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <td><img className="thumb thumb-square" src={p.imageUrl} alt="" /></td>
                  <td><Link className="row-title" href={`/admin/produits/${p.id}`}>{p.titre}</Link></td>
                  <td>{p.tags.map((t) => <span key={t} className="badge" style={{ marginRight: 4 }}>{t}</span>)}</td>
                  <td className="actions">
                    <MoveButtons kind="produit" id={p.id} first={i === 0} last={i === produits.length - 1} />
                    <Link className="btn btn-small btn-outline" href={`/admin/produits/${p.id}`}>Modifier</Link>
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
