import Link from "next/link";
import { requireAdmin } from "@/lib/auth/session";
import { logoutAction } from "../actions";
import { NavLink } from "@/components/admin/NavLink";
import { Icon } from "@/components/admin/Icon";
import { getReglages } from "@/lib/content/repository";

export default async function EspaceLayout({ children }: { children: React.ReactNode }) {
  const [user, { logoUrl }] = await Promise.all([requireAdmin(), getReglages()]);
  return (
    <div className="admin-shell">
      <header className="admin-header">
        <Link href="/admin" className="admin-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoUrl ?? "/abc.svg"} alt="" width={40} height={40} />
          <span>ABC <em>Admin</em></span>
        </Link>
        <div className="header-actions">
          <span className="header-user"><Icon name="profile" />{user.nom}</span>
          <a href="/" target="_blank" rel="noopener" className="header-link"><Icon name="eye" />Voir le site</a>
          <form action={logoutAction}>
            <button type="submit" className="header-link"><Icon name="logout" />Déconnexion</button>
          </form>
        </div>
      </header>
      <div className="admin-strip" aria-hidden="true" />

      <nav className="admin-nav" aria-label="Administration">
        <div className="admin-nav-group">
          <NavLink href="/admin" icon="dashboard" exact>Tableau de bord</NavLink>
        </div>
        <div className="admin-nav-group">
          <div className="admin-nav-title">Contenu</div>
          <NavLink href="/admin/actualites" icon="datasheet">Actualités</NavLink>
          <NavLink href="/admin/categories" icon="checklist">Catégories</NavLink>
          <NavLink href="/admin/matchs" icon="whistle">Matchs</NavLink>
          <NavLink href="/admin/adversaires" icon="field">Équipes adverses</NavLink>
        </div>
        <div className="admin-nav-group">
          <div className="admin-nav-title">Club</div>
          <NavLink href="/admin/joueurs" icon="jersey">Effectifs</NavLink>
          <NavLink href="/admin/hall-of-fame" icon="spark">Hall of Fame</NavLink>
          <NavLink href="/admin/partenaires" icon="heart">Partenaires</NavLink>
          <NavLink href="/admin/produits" icon="shirt">Boutique</NavLink>
        </div>
        <div className="admin-nav-group">
          <div className="admin-nav-title">Inscriptions</div>
          <NavLink href="/admin/academy" icon="child">ABC Academy</NavLink>
          <NavLink href="/admin/abonnes" icon="ticket">Abonnés</NavLink>
        </div>
        <div className="admin-nav-group">
          <div className="admin-nav-title">Site</div>
          <NavLink href="/admin/reglages" icon="settings">Réglages du site</NavLink>
          <NavLink href="/admin/reseaux" icon="instagram">Réseaux sociaux</NavLink>
          <NavLink href="/admin/pages-legales/mentions-legales" icon="lock">Mentions légales</NavLink>
          <NavLink href="/admin/pages-legales/confidentialite" icon="lock">Confidentialité</NavLink>
          <NavLink href="/admin/utilisateurs" icon="user">Administrateurs</NavLink>
          <NavLink href="/admin/compte" icon="lock">Mon mot de passe</NavLink>
        </div>
      </nav>

      <main className="admin-main">{children}</main>
    </div>
  );
}
