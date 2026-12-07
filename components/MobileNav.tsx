"use client";
import { EQUIPES } from "@/lib/equipes";

const mobileButtons = [
  { label: "Boutique", href: "https://flexxnow.com/collections/abc-fighters", cls: "shop" },
  { label: "Actualités", href: "/actualites", cls: "" },
];

const mobileMenuItems = [
  { label: "Le Club", href: "/histoire" },
  ...EQUIPES.map((e) => ({ label: e.titre, href: e.path })),
  { label: "ABC Academy", href: "/academy" },
  { label: "Membership", href: "/membership" },
  { label: "ABC Cares", href: "/abc-cares" },
  { label: "Partenaires", href: "/partenaires" },
];

export default function MobileNav({ isOpen, onClose, logoUrl }: { isOpen: boolean; onClose: () => void; logoUrl: string }) {
  return (
    <>
      <div id="mobile-nav" className="sidenav" style={{ transform: isOpen ? "translateX(0)" : "translateX(-105%)", transition: "transform 0.3s ease" }}>
        <div className="flex-columns">
          <div className="nav">
            <button onClick={onClose} className="sidenav-close btn white" aria-label="fermer">
              <span className="icon icon-close"></span>
            </button>
          </div>
          <a href="/" className="site-logo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoUrl} alt="Abidjan Basketball Club" width={480} height={432} className="logo responsive-img" />
          </a>
          <div className="nav"></div>
        </div>

        <ul id="mobile-buttons" className="mobile-buttons">
          {mobileButtons.map((btn) => (
            <li key={btn.label} className={`menu-item${btn.cls ? ` ${btn.cls}` : ""}`}>
              <a href={btn.href}>{btn.label}</a>
            </li>
          ))}
        </ul>

        <ul id="mobile-menu" className="mobile-menu">
          {mobileMenuItems.map((item) => (
            <li key={item.label} className="menu-item">
              <a href={item.href}>{item.label}</a>
            </li>
          ))}
        </ul>
      </div>

      {isOpen && (
        <div className="sidenav-overlay" onClick={onClose} />
      )}
    </>
  );
}
