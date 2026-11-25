import Link from "next/link";
import { requireAdmin } from "@/lib/auth/session";
import { logoutAction } from "../actions";
import { NavLink } from "@/components/admin/NavLink";

export default async function EspaceLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return (
    <div className="admin-shell">
      <nav className="admin-nav" aria-label="Administration">
        <Link href="/admin" className="admin-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/abc-logo-white.svg" alt="" width={36} height={36} />
          <span>ABC Admin</span>
        </Link>
        <div className="admin-nav-group">
          <NavLink href="/admin" exact>Tableau de bord</NavLink>
        </div>
        <div className="admin-nav-group">
          <div className="admin-nav-title">Contenu</div>
          <NavLink href="/admin/actualites">Actualités</NavLink>
          <NavLink href="/admin/categories">Catégories</NavLink>
          <NavLink href="/admin/matchs">Matchs</NavLink>
        </div>
        <div className="admin-nav-group">
          <div className="admin-nav-title">Club</div>
          <NavLink href="/admin/joueurs">Effectifs</NavLink>
          <NavLink href="/admin/partenaires">Partenaires</NavLink>
          <NavLink href="/admin/produits">Boutique</NavLink>
        </div>
        <div className="admin-nav-group">
          <div className="admin-nav-title">Site</div>
          <NavLink href="/admin/pages-legales/mentions-legales">Mentions légales</NavLink>
          <NavLink href="/admin/pages-legales/confidentialite">Confidentialité</NavLink>
          <NavLink href="/admin/utilisateurs">Administrateurs</NavLink>
        </div>
        <div className="admin-nav-footer">
          <span>{user.nom}</span>
          <Link href="/admin/compte">Mon mot de passe</Link>
          <a href="/" target="_blank" rel="noopener">Voir le site ↗</a>
          <form action={logoutAction}><button type="submit">Se déconnecter</button></form>
        </div>
      </nav>
      <main className="admin-main">{children}</main>
    </div>
  );
}
