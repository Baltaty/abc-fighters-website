import Link from "next/link";
import { Icon } from "@/components/admin/Icon";
import { requireAdmin } from "@/lib/auth/session";
import { listeInscriptions } from "@/lib/espace/inscriptions";
import { CATEGORIES_ACADEMY, nomCategorie, moisDeLaSaison } from "@/lib/academy";

export const metadata = { title: "ABC Academy" };

const STATUTS = [
  { id: "", label: "Tous" },
  { id: "inscrit", label: "Inscrits" },
  { id: "en_attente_paiement", label: "En attente de paiement" },
];

export default async function AcademyAdmin({ searchParams }: { searchParams: Promise<{ categorie?: string; statut?: string }> }) {
  await requireAdmin();
  const { categorie = "", statut = "" } = await searchParams;
  const rows = await listeInscriptions({ categorie: categorie || undefined, statut: statut || undefined });
  const lien = (o: { categorie?: string; statut?: string }) => {
    const p = new URLSearchParams({ categorie, statut, ...o });
    for (const [k, v] of [...p]) if (!v) p.delete(k);
    return `/admin/academy${p.size ? `?${p}` : ""}`;
  };
  const moisCourant = new Date().toISOString().slice(0, 7);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>ABC <strong>Academy</strong></h1>
          <p>Inscriptions faites sur le site, avec le suivi des mensualités. Un paiement en espèces se saisit dans la fiche de l&apos;inscrit.</p>
        </div>
        <a href={`/admin/academy/export${categorie || statut ? `?${new URLSearchParams({ categorie, statut })}` : ""}`} className="btn btn-outline"><Icon name="download" />Exporter (Excel)</a>
      </div>
      <div className="season-switch">
        <span className="season-switch-label">Statut</span>
        {STATUTS.map((s) => <Link key={s.id} href={lien({ statut: s.id })} aria-current={statut === s.id ? "page" : undefined}>{s.label}</Link>)}
      </div>
      <div className="season-switch">
        <span className="season-switch-label">Catégorie</span>
        <Link href={lien({ categorie: "" })} aria-current={!categorie ? "page" : undefined}>Toutes</Link>
        {CATEGORIES_ACADEMY.map((c) => <Link key={c.id} href={lien({ categorie: c.id })} aria-current={categorie === c.id ? "page" : undefined}>{c.nom}</Link>)}
      </div>
      <div className="table-wrap">
        {rows.length === 0 ? (
          <div className="empty"><Icon name="child" /><p>Aucune inscription pour ces critères.</p></div>
        ) : (
          <table className="data">
            <thead><tr><th>Joueur</th><th>Catégorie</th><th>Contact</th><th>Statut</th><th>Mensualités</th><th>Inscrit le</th></tr></thead>
            <tbody>
              {rows.map(({ inscription: i, compteEmail, compteTelephone, moisPayes }) => {
                const dus = moisDeLaSaison(i.createdAt).filter((m) => m <= moisCourant).length;
                return (
                  <tr key={i.id}>
                    <td><Link className="row-title" href={`/admin/academy/${i.id}`}>{i.nomJoueur}</Link></td>
                    <td>{nomCategorie(i.categorie)}{i.categorie !== "espoirs" ? ` · ${i.seances}×/sem.` : ""}</td>
                    <td>{compteEmail}<br /><small>{compteTelephone}</small></td>
                    <td>{i.statut === "inscrit" ? <span className="badge badge-live">Inscrit</span> : <span className="badge badge-draft">En attente</span>}</td>
                    <td className="num">{i.statut === "inscrit" ? <>{moisPayes} payé{moisPayes > 1 ? "s" : ""}{dus > moisPayes ? <> · <strong style={{ color: "var(--red)" }}>{dus - moisPayes} en retard</strong></> : null}</> : "—"}</td>
                    <td>{i.createdAt.toLocaleDateString("fr-FR")}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
