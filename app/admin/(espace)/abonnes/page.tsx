import Link from "next/link";
import { Icon } from "@/components/admin/Icon";
import { requireAdmin } from "@/lib/auth/session";
import { listeAbonnes } from "@/lib/espace/abonnes";
import { PASS, passParId } from "@/lib/abonnements";
import { formatFcfa } from "@/lib/academy";
import { goodiesAction } from "@/app/admin/actions";

export const metadata = { title: "Abonnés" };

export default async function AbonnesAdmin({ searchParams }: { searchParams: Promise<{ pass?: string; statut?: string }> }) {
  await requireAdmin();
  const { pass = "", statut = "actif" } = await searchParams;
  const rows = await listeAbonnes({ pass: pass || undefined, statut: statut || undefined });
  const lien = (o: { pass?: string; statut?: string }) => {
    const p = new URLSearchParams({ pass, statut, ...o });
    for (const [k, v] of [...p]) if (!v && k === "pass") p.delete(k);
    return `/admin/abonnes?${p}`;
  };
  const total = rows.filter((a) => a.statut === "actif").reduce((s, a) => s + (passParId(a.pass)?.prix ?? 0), 0);

  return (
    <>
      <div className="page-head">
        <div>
          <h1><strong>Abonnés</strong></h1>
          <p>Membres ayant pris un pass sur le site. La carte virtuelle est envoyée automatiquement après le paiement.</p>
        </div>
        <a href={`/admin/abonnes/export?${new URLSearchParams({ pass, statut })}`} className="btn btn-outline"><Icon name="download" />Exporter (Excel)</a>
      </div>
      <div className="season-switch">
        <span className="season-switch-label">Statut</span>
        <Link href={lien({ statut: "actif" })} aria-current={statut === "actif" ? "page" : undefined}>Membres actifs</Link>
        <Link href={lien({ statut: "en_attente_paiement" })} aria-current={statut === "en_attente_paiement" ? "page" : undefined}>Paiement non abouti</Link>
        <Link href={lien({ statut: "" })} aria-current={!statut ? "page" : undefined}>Tous</Link>
      </div>
      <div className="season-switch">
        <span className="season-switch-label">Pass</span>
        <Link href={lien({ pass: "" })} aria-current={!pass ? "page" : undefined}>Tous</Link>
        {PASS.map((p) => <Link key={p.id} href={lien({ pass: p.id })} aria-current={pass === p.id ? "page" : undefined}>{p.nom}</Link>)}
      </div>
      {statut === "actif" && rows.length > 0 && <p>{rows.length} membre{rows.length > 1 ? "s" : ""} · {formatFcfa(total)}</p>}
      <div className="table-wrap">
        {rows.length === 0 ? (
          <div className="empty"><Icon name="ticket" /><p>Aucun abonné pour ces critères.</p></div>
        ) : (
          <table className="data">
            <thead><tr><th>N°</th><th>Membre</th><th>Pass</th><th>Contact</th><th>T-shirt</th><th>Payé le</th><th>Goodies</th><th></th></tr></thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id}>
                  <td><small>{a.numero ?? "—"}</small></td>
                  <td className="row-title">{a.prenom} {a.nom}</td>
                  <td>{passParId(a.pass)?.nom ?? a.pass}</td>
                  <td>{a.email}<br /><small>{a.telephone}</small></td>
                  <td>{a.tailleTshirt ?? "—"}</td>
                  <td>{a.payeLe ? a.payeLe.toLocaleDateString("fr-FR") : <span className="badge badge-draft">Non payé</span>}</td>
                  <td>
                    {a.statut === "actif" && (
                      <form action={goodiesAction}>
                        <input type="hidden" name="id" value={a.id} />
                        <input type="hidden" name="remis" value={a.goodiesRemis ? "0" : "1"} />
                        <button type="submit" className={`btn btn-small ${a.goodiesRemis ? "btn-outline" : "btn-ghost"}`} title="Cliquer pour changer">
                          {a.goodiesRemis ? <><Icon name="check" />Remis</> : "À remettre"}
                        </button>
                      </form>
                    )}
                  </td>
                  <td className="actions">
                    {a.statut === "actif" && <a className="btn btn-small btn-outline" href={`/abonnement/carte/${a.carteToken}`} target="_blank" rel="noopener">Carte</a>}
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
