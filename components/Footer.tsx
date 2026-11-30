import { getPartenaires, getReglages, getReseaux } from "@/lib/content/repository";
import { EQUIPES } from "@/lib/equipes";
import { reseauInfo } from "@/lib/reseaux";
import { DEFAULT_LOGO } from "@/lib/site";

const col1Links = [
  { label: "Accueil", href: "/" },
  ...EQUIPES.map((e) => ({ label: e.label, href: e.path })),
  { label: "Histoire du club", href: "/histoire" },
  { label: "Nos partenaires", href: "/partenaires" },
];

const col2Links = [
  { label: "Boutique", href: "https://flexxnow.com/collections/abc-fighters" },
  { label: "Actualités", href: "/actualites" },
  { label: "ABC Cares", href: "/abc-cares" },
];

const col3Links = [
  { label: "Contact", href: "/contact" },
  { label: "Confidentialité", href: "/confidentialite" },
  { label: "Mentions légales", href: "/mentions-legales" },
];

export default async function Footer() {
  const [partenaires, equipementiers, reseaux, { logoUrl }] = await Promise.all([
    getPartenaires("partenaire"),
    getPartenaires("equipementier"),
    getReseaux(),
    getReglages(),
  ]);
  const partners = partenaires.map((p) => ({ name: p.nom, href: p.lien ?? "#", img: p.logoUrl }));
  const socialLinks = reseaux.flatMap((r) => {
    const info = reseauInfo(r.reseau);
    return info ? [{ id: r.id, cls: r.reseau, icon: `icon-${info.icon}`, href: r.url, label: info.label }] : [];
  });
  return (
    <footer className="page-footer">
      {equipementiers.length > 0 && (
        <div className="kit-supplier">
          <span className="kit-supplier__label">Équipementier officiel</span>
          {equipementiers.map((e) => (
            <a key={e.id} href={e.lien ?? "#"} target="_blank" rel="noopener" title={e.nom}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={e.logoUrl} alt={e.nom} height={60} />
            </a>
          ))}
        </div>
      )}
      <div className="partners-ticker-wrap">
        <div aria-hidden="true" className="pattern-strip-bar" />
        <div className="partners-ticker">
        <div className="partners-ticker__track">
          {[...partners, ...partners, ...partners, ...partners].map((p, i) => (
            <a key={i} href={p.href} target="_blank" rel="noopener" title={p.name} className="partners-ticker__item">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.img} alt={p.name} height={100} />
            </a>
          ))}
        </div>
      </div>
        <div aria-hidden="true" className="pattern-strip-bar" />
      </div>
      <div className="alignwide">
        <div className="flex-columns">
          <div className="footer-column footer-col-1">
            <div className="footer-widget">
              <a href="/" className="site-logo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={logoUrl ?? DEFAULT_LOGO}
                  alt="Abidjan Basketball Club"
                  width={480}
                  height={432}
                  className="logo responsive-img"
                />
              </a>
            </div>
          </div>

          <div className="footer-column footer-col-2">
            <div className="footer-widget">
              <ul className="menu">
                {col1Links.map((link) => (
                  <li key={link.label} className="menu-item">
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="footer-column footer-col-3">
            <div className="footer-widget">
              <ul className="menu">
                {col2Links.map((link) => (
                  <li key={link.label} className="menu-item">
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="footer-column footer-col-4">
            <div className="footer-widget">
              <ul className="menu">
                {col3Links.map((link) => (
                  <li key={link.label} className="menu-item">
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {socialLinks.length > 0 && (
            <div className="footer-column footer-col-5">
              <div className="footer-widget">
                <div className="footer-widget-title">Suivez-nous</div>
                <ul id="social-menu" className="social-menu">
                  {socialLinks.map((s) => (
                    <li key={s.id} className={s.cls}>
                      <a href={s.href} title={s.label} aria-label={s.label} target="_blank" rel="nofollow noopener">
                        <span className={`icon ${s.icon}`}></span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        <p className="delacreme center-align">
          Copyright © {new Date().getFullYear()} Abidjan Basketball Club. Tous droits réservés. <br /> Réalisé par{" "}
          <a href="https://www.linkedin.com/in/fabrice-tra-540280126/" target="_blank" rel="noopener">LaunchLoop Studios 🚀</a>.
        </p>
      </div>
    </footer>
  );
}
