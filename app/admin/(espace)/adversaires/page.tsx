import Link from "next/link";
import { Icon } from "@/components/admin/Icon";
import { requireAdmin } from "@/lib/auth/session";
import { getAdversaires } from "@/lib/content/repository";
import { DEFAULT_ADVERSAIRE_LOGO } from "@/lib/site";

export const metadata = { title: "Équipes adverses" };

export default async function AdversairesAdmin() {
  await requireAdmin();
  const equipes = await getAdversaires();
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Équipes <strong>adverses</strong></h1>
          <p>Ajoutez chaque équipe une seule fois avec son logo, puis choisissez-la en créant un match. Un changement de nom ou de logo s&apos;applique à tous ses matchs.</p>
        </div>
        <Link href="/admin/adversaires/nouveau" className="btn btn-primary"><Icon name="plus" />Ajouter une équipe</Link>
      </div>
      <div className="table-wrap">
        {equipes.length === 0 ? (
          <div className="empty">
            <Icon name="field" />
            <p>Aucune équipe adverse pour le moment.</p>
            <Link href="/admin/adversaires/nouveau" className="btn btn-primary"><Icon name="plus" />Ajouter la première</Link>
          </div>
        ) : (
          <table className="data">
            <thead><tr><th style={{ width: 64 }}></th><th>Équipe</th><th style={{ width: 110 }}>Matchs</th><th></th></tr></thead>
            <tbody>
              {equipes.map((e) => (
                <tr key={e.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <td><img className="thumb thumb-square" src={e.logoUrl ?? DEFAULT_ADVERSAIRE_LOGO} alt="" /></td>
                  <td><Link className="row-title" href={`/admin/adversaires/${e.id}`}>{e.nom}</Link></td>
                  <td className="num">{e.nbMatchs}</td>
                  <td className="actions"><Link className="btn btn-small btn-outline" href={`/admin/adversaires/${e.id}`}>Modifier</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
