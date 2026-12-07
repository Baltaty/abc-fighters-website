"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import MobileNav from "@/components/MobileNav";
import { EQUIPES } from "@/lib/equipes";

const leftMenuItems: { label: string; href: string; sub?: { label: string; href: string }[] }[] = [
  { label: "Le Club", href: "/histoire" },
  {
    label: "Équipes",
    href: EQUIPES[0].path,
    sub: EQUIPES.map((e) => ({ label: e.titre, href: e.path })),
  },
  { label: "Actualités", href: "/actualites" },
  { label: "ABC Academy", href: "/academy" },
];

const rightMenuItems = [
  { label: "Abonnement", href: "/abonnement" },
  { label: "ABC Cares", href: "/abc-cares" },
  { label: "Nos partenaires", href: "/partenaires" },
  { label: "Boutique", href: "https://flexxnow.com/collections/abc-fighters" },
];

const megaMenuItems = [
  {
    label: "Équipes",
    sub: EQUIPES.map((e) => ({ label: e.label, href: e.path })),
  },
  {
    label: "Le Club",
    sub: [
      { label: "Histoire", href: "/histoire" },
      { label: "Actualités", href: "/actualites" },
      { label: "ABC Academy", href: "/academy" },
      { label: "Abonnement", href: "/abonnement" },
      { label: "ABC Cares", href: "/abc-cares" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    label: "Partenaires",
    sub: [
      { label: "Nos partenaires", href: "/partenaires" },
    ],
  },
];

export default function HeaderClient({ logoUrl }: { logoUrl: string }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() { setScrolled(window.scrollY > 10); }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
    <MobileNav isOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} logoUrl={logoUrl} />
    <header className="site-header">
      <div className="alignwide">
        <div className="flex-columns medium-flex header-wrapper">
          <div className="top-menu-wrapper left-wrapper">
            <a
              className="burger-menu hide-on-large-only"
              onClick={() => setMobileNavOpen(true)}
              onTouchEnd={(e) => { e.preventDefault(); setMobileNavOpen(true); }}
              aria-label="Menu"
            >
              Menu
            </a>
            <ul id="left-menu" className="top-menu hide-on-med-and-down">
              {leftMenuItems.map((item) => (
                <li key={item.label} className={`menu-item${item.sub ? " menu-item-has-children" : ""}`}>
                  <a href={item.href}>{item.label}</a>
                  {item.sub && (
                    <ul className="sub-menu">
                      {item.sub.map((s) => (
                        <li key={s.label} className="menu-item">
                          <a href={s.href}>{s.label}</a>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <Link href="/" className="site-logo">
            {/* Logo modifiable dans l'admin (SVG possible) : balise img simple. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoUrl}
              alt="Abidjan Basketball Club"
              width={480}
              height={432}
              className="logo responsive-img"
              fetchPriority="high"
            />
          </Link>

          <div className="top-menu-wrapper right-wrapper">
            <ul id="right-menu" className="top-menu hide-on-med-and-down">
              {rightMenuItems.map((item) => (
                <li key={item.label} className="menu-item">
                  <a href={item.href}>{item.label}</a>
                </li>
              ))}
            </ul>
            <ul className="lang-switch hide-on-small-only">
              <li>
                <span className="flag flag-fr"></span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mega-menu-wrapper hide-on-med-and-down">
        <div className="alignwide">
          <ul id="megamenu" className="megamenu">
            {megaMenuItems.map((item) => (
              <li key={item.label} className="menu-item menu-item-has-children">
                <a>{item.label}</a>
                <ul className="sub-menu">
                  {item.sub.map((s) => (
                    <li key={s.label} className="menu-item">
                      <a href={s.href}>{s.label}</a>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div
        aria-hidden="true"
        style={{
          width: "100%",
          height: scrolled ? "0px" : "20px",
          backgroundImage: "url(/pattern-strip.svg)",
          backgroundRepeat: "repeat-x",
          backgroundSize: "auto 20px",
          overflow: "hidden",
          transition: "height 0.3s ease",
        }}
      />
    </header>
    </>
  );
}
