import Link from "next/link";
import { requireAdmin } from "@/lib/auth/session";
import { getCounts, getMatchs, getActualites } from "@/lib/content/repository";
import { formatDate, formatDateTime } from "@/lib/admin/format";
import { isBlobConfigured } from "@/lib/storage";
import { Icon, type IconName } from "@/components/admin/Icon";

export const metadata = { title: "Tableau de bord" };

export default async function Dashboard() {
  const user = await requireAdmin();
  const [counts, matchs, actus] = await Promise.all([getCounts(), getMatchs(), getActualites({ limit: 5, includeDrafts: true })]);
  const next = matchs.find((m) => m.date && new Date(m.date) >= new Date());

  const stats: { label: string; value: number; href: string; icon: IconName }[] = [
    { label: "Actualités", value: counts.actualites, href: "/admin/actualites", icon: "datasheet" },
    { label: "Matchs à venir", value: counts.matchsAVenir, href: "/admin/matchs", icon: "whistle" },
    { label: "Joueurs (saison)", value: counts.joueurs, href: "/admin/joueurs", icon: "jersey" },
    { label: "Partenaires", value: counts.partenaires, href: "/admin/partenaires", icon: "heart" },
    { label: "Produits", value: counts.produits, href: "/admin/produits", icon: "shirt" },
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Bonjour <strong>{user.nom.split(" ")[0]}</strong></h1>
          <p>Tout ce que vous publiez ici apparaît sur le site dans les secondes qui suivent.</p>
        </div>
        <div className="quick-links">
          <Link href="/admin/actualites/nouveau" className="btn btn-primary"><Icon name="plus" />Nouvelle actualité</Link>
          <Link href="/admin/matchs/nouveau" className="btn"><Icon name="plus" />Nouveau match</Link>
        </div>
      </div>

      {!isBlobConfigured() && (
        <div className="alert alert-info" style={{ marginBottom: 24 }}>
          <Icon name="bell" />
          Stockage d&apos;images Vercel Blob non configuré : les images envoyées sont enregistrées localement (développement uniquement).
        </div>
      )}

      <div className="stats">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="stat">
            <Icon name={s.icon} />
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </Link>
        ))}
      </div>

      <section className="panel">
        <h2><Icon name="whistle" />Prochain match</h2>
        {next ? (
          <>
            <div className="next-match">
              <div className="team">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={next.logoDomicileUrl || "/abc.svg"} alt="" />
                {next.domicile}
              </div>
              <div className="vs">VS</div>
              <div className="team">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={next.logoExterieurUrl || "/abc.svg"} alt="" />
                {next.exterieur}
              </div>
            </div>
            <div className="next-match-meta">
              <span><Icon name="date" />{next.competition} · {next.date ? formatDateTime(new Date(next.date)) : "Date à confirmer"}</span>
              {next.lieu && <span><Icon name="location" />{next.lieu}</span>}
              <Link href={`/admin/matchs/${next.id}`} className="btn btn-small btn-outline">Modifier</Link>
            </div>
          </>
        ) : (
          <div className="empty">
            <Icon name="whistle" />
            <p>Aucun match à venir</p>
            <Link href="/admin/matchs/nouveau" className="btn btn-primary"><Icon name="plus" />Programmer un match</Link>
          </div>
        )}
      </section>

      <section className="panel">
        <h2><Icon name="datasheet" />Dernières actualités</h2>
        {actus.length === 0 ? (
          <p className="field-hint">Aucune actualité.</p>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <tbody>
                {actus.map((a) => (
                  <tr key={a.id}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <td style={{ width: 88 }}>{a.imageUrl ? <img className="thumb" src={a.imageUrl} alt="" /> : <span className="thumb" />}</td>
                    <td><Link className="row-title" href={`/admin/actualites/${a.id}`}>{a.titre}</Link></td>
                    <td>{a.publie ? <span className="badge badge-live">Publiée</span> : <span className="badge badge-draft">Brouillon</span>}</td>
                    <td className="num">{formatDate(a.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
