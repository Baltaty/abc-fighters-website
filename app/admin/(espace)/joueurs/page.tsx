import Link from "next/link";
import { Icon } from "@/components/admin/Icon";
import { requireAdmin } from "@/lib/auth/session";
import { getJoueurs, getSaisons, getReglages } from "@/lib/content/repository";
import { MoveButtons } from "@/components/admin/MoveButtons";
import { copierEffectifAction } from "@/app/admin/actions";
import { EQUIPES, equipeInfo } from "@/lib/equipes";
import { isSaison, saisonPrecedente, saisonSuivante } from "@/lib/saison";

export const metadata = { title: "Effectifs" };

export default async function JoueursAdmin({ searchParams }: { searchParams: Promise<{ equipe?: string; saison?: string }> }) {
  await requireAdmin();
  const params = await searchParams;
  const equipe = equipeInfo(params.equipe) ?? EQUIPES[0];
  const [{ saisonCourante }, saisonsExistantes] = await Promise.all([getReglages(), getSaisons(equipe.value)]);
  const saison = params.saison && isSaison(params.saison) ? params.saison : saisonCourante;
  // On propose aussi la saison suivante, pour préparer le prochain effectif.
  const saisons = [...new Set([saisonSuivante(saisonsExistantes[0]), ...saisonsExistantes, saison])].sort((a, b) => b.localeCompare(a));
  const joueurs = await getJoueurs(equipe.value, saison);
  const precedente = saisonPrecedente(saison);
  const precedenteJoueurs = joueurs.length === 0 ? await getJoueurs(equipe.value, precedente) : [];
  const url = (e: string, s: string) => `/admin/joueurs?equipe=${e}&saison=${s}`;
  const publicPath = saison === saisonCourante ? equipe.path : `${equipe.path}/${saison}`;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Les <strong>effectifs</strong></h1>
          <p>
            L&apos;ordre ci-dessous est celui de la page <a href={publicPath} target="_blank" rel="noopener">{publicPath}</a>.
            {" "}Saison affichée par défaut sur le site : <strong>{saisonCourante}</strong> (modifiable dans les <Link href="/admin/reglages">réglages</Link>).
          </p>
        </div>
        <Link href={`/admin/joueurs/nouveau?equipe=${equipe.value}&saison=${saison}`} className="btn btn-primary"><Icon name="plus" />Ajouter un joueur</Link>
      </div>
      <nav className="tabs" aria-label="Équipes">
        {EQUIPES.map((e) => (
          <Link key={e.value} href={url(e.value, saison)} aria-current={e.value === equipe.value ? "page" : undefined}>{e.label}</Link>
        ))}
      </nav>
      <nav className="season-switch" aria-label="Saisons">
        <span className="season-switch-label"><Icon name="date" />Saison</span>
        {saisons.map((s) => (
          <Link key={s} href={url(equipe.value, s)} aria-current={s === saison ? "page" : undefined}>
            {s}{s === saisonCourante && <span className="badge badge-live">En ligne</span>}
          </Link>
        ))}
      </nav>
      <div className="table-wrap">
        {joueurs.length === 0 ? (
          <div className="empty">
            <Icon name="jersey" />
            <p>Aucun joueur en {saison}.</p>
            {precedenteJoueurs.length > 0 && (
              <form action={copierEffectifAction}>
                <input type="hidden" name="equipe" value={equipe.value} />
                <input type="hidden" name="depuis" value={precedente} />
                <input type="hidden" name="vers" value={saison} />
                <button type="submit" className="btn btn-primary">
                  <Icon name="refresh" />Reprendre {precedenteJoueurs.length > 1 ? `les ${precedenteJoueurs.length} joueurs` : "le joueur"} de {precedente}
                </button>
                <p className="field-hint">Vous pourrez ensuite retirer les départs et ajouter les arrivées.</p>
              </form>
            )}
          </div>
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
