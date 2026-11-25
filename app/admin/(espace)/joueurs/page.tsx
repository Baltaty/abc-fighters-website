import Link from "next/link";
import { Icon } from "@/components/admin/Icon";
import { requireAdmin } from "@/lib/auth/session";
import { getJoueurs } from "@/lib/content/repository";
import { MoveButtons } from "@/components/admin/MoveButtons";
import type { Equipe } from "@/lib/db/schema";

export const metadata = { title: "Effectifs" };

const EQUIPES: { value: Equipe; label: string; path: string }[] = [
  { value: "masculine", label: "Équipe masculine", path: "/effectif-masculin" },
  { value: "feminine", label: "Équipe féminine", path: "/effectif-feminin" },
];

export default async function JoueursAdmin({ searchParams }: { searchParams: Promise<{ equipe?: string }> }) {
  await requireAdmin();
  const { equipe: param } = await searchParams;
  const equipe = EQUIPES.find((e) => e.value === param) ?? EQUIPES[0];
  const joueurs = await getJoueurs(equipe.value);
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Les <strong>effectifs</strong></h1>
          <p>L&apos;ordre ci-dessous est celui de la page <a href={equipe.path} target="_blank" rel="noopener">{equipe.path}</a>.</p>
        </div>
        <Link href={`/admin/joueurs/nouveau?equipe=${equipe.value}`} className="btn btn-primary"><Icon name="plus" />Ajouter un joueur</Link>
      </div>
      <nav className="tabs" aria-label="Équipes">
        {EQUIPES.map((e) => (
          <Link key={e.value} href={`/admin/joueurs?equipe=${e.value}`} aria-current={e.value === equipe.value ? "page" : undefined}>{e.label}</Link>
        ))}
      </nav>
      <div className="table-wrap">
        {joueurs.length === 0 ? (
          <div className="empty"><Icon name="jersey" /><p>Aucun joueur dans cette équipe.</p></div>
        ) : (
          <table className="data">
            <thead><tr><th style={{ width: 64 }}></th><th style={{ width: 60 }}>N°</th><th>Nom</th><th>Poste</th><th></th></tr></thead>
            <tbody>
              {joueurs.map((j, i) => (
                <tr key={j.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <td>{j.photoUrl ? <img className="thumb thumb-square" src={j.photoUrl} alt="" /> : <span className="thumb thumb-square" />}</td>
                  <td className="jersey">{j.numero ?? "—"}</td>
                  <td><Link className="row-title" href={`/admin/joueurs/${j.id}`}>{j.nom}</Link></td>
                  <td>{j.poste ?? "—"}</td>
                  <td className="actions">
                    <MoveButtons kind="joueur" id={j.id} first={i === 0} last={i === joueurs.length - 1} />
                    <Link className="btn btn-small btn-outline" href={`/admin/joueurs/${j.id}`}>Modifier</Link>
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
