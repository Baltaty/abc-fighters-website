import Link from "next/link";
import { requireAdmin } from "@/lib/auth/session";
import { getCounts, getMatchs, getActualites } from "@/lib/content/repository";
import { formatDate, formatDateTime } from "@/lib/admin/format";
import { isBlobConfigured } from "@/lib/storage";

export const metadata = { title: "Tableau de bord" };

export default async function Dashboard() {
  const user = await requireAdmin();
  const [counts, matchs, actus] = await Promise.all([getCounts(), getMatchs(), getActualites({ limit: 5, includeDrafts: true })]);
  const next = matchs.find((m) => new Date(m.date) >= new Date());

  const stats = [
    { label: "Actualités", value: counts.actualites, href: "/admin/actualites" },
    { label: "Matchs à venir", value: counts.matchsAVenir, href: "/admin/matchs" },
    { label: "Joueurs", value: counts.joueurs, href: "/admin/joueurs" },
    { label: "Partenaires", value: counts.partenaires, href: "/admin/partenaires" },
    { label: "Produits boutique", value: counts.produits, href: "/admin/produits" },
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Bonjour {user.nom.split(" ")[0]}</h1>
          <p>Tout ce que vous publiez ici apparaît sur le site dans les secondes qui suivent.</p>
        </div>
        <div className="quick-links">
          <Link href="/admin/actualites/nouveau" className="btn btn-primary">Nouvelle actualité</Link>
          <Link href="/admin/matchs/nouveau" className="btn">Nouveau match</Link>
        </div>
      </div>

      {!isBlobConfigured() && (
        <div className="alert alert-info" style={{ marginBottom: 24 }}>
          Stockage d&apos;images Vercel Blob non configuré : les images envoyées sont enregistrées localement (développement uniquement).
        </div>
      )}

      <div className="stats">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="stat">
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </Link>
        ))}
      </div>

      <section className="panel">
        <h2>Prochain match</h2>
        {next ? (
          <div className="next-match">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={next.logoDomicileUrl || "/abc.svg"} alt="" />
            <strong>{next.domicile}</strong>
            <span className="vs">vs</span>
            <strong>{next.exterieur}</strong>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={next.logoExterieurUrl || "/abc.svg"} alt="" />
            <span>— {next.competition}, {formatDateTime(new Date(next.date))}</span>
            <Link href={`/admin/matchs/${next.id}`} className="btn btn-small">Modifier</Link>
          </div>
        ) : (
          <p className="field-hint">Aucun match à venir : le compte à rebours de l&apos;accueil affiche « Prochain match » sans date.</p>
        )}
      </section>

      <section className="panel">
        <h2>Dernières actualités</h2>
        {actus.length === 0 ? (
          <p className="field-hint">Aucune actualité.</p>
        ) : (
          <table className="data">
            <tbody>
              {actus.map((a) => (
                <tr key={a.id}>
                  <td><Link className="row-title" href={`/admin/actualites/${a.id}`}>{a.titre}</Link></td>
                  <td>{a.publie ? <span className="badge badge-live">Publiée</span> : <span className="badge badge-draft">Brouillon</span>}</td>
                  <td className="num">{formatDate(a.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
