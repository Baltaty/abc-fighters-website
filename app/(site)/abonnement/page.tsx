import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { PASS } from "@/lib/abonnements";
import { CLUB_TELEPHONE, CLUB_TELEPHONE_LIEN } from "@/lib/club-contact";

export const metadata: Metadata = {
  title: "Abonnement - Abidjan Basketball Club",
  description: "Les pass membres de l'Abidjan Basketball Club pour la saison 2026-27 : rejoignez notre Fight Club.",
};

const fcfa = (n: number) => n.toLocaleString("fr-FR").replace(/ | /g, " ");

export default function AbonnementPage() {
  return (
    <>
      <Header />
      <main className="page membership">
        <section className="pbb-block page-title alignstretch center-align">
          <h1 className="shadow-title">Rejoignez notre <strong>Fight Club</strong></h1>
        </section>

        <div className="alignwide" style={{ padding: "0 0 80px" }}>
          <p className="academy-lead">
            Nos pass membres pour la saison 2026-27. Votre soutien fait la différence : choisissez votre pass et soutenez
            durablement le club.
          </p>

          <div className="pass-grid">
            {PASS.map((p) => (
              <article key={p.id} className="pass-card" style={{ "--pass": p.couleur } as React.CSSProperties}>
                <div className="pass-card__ticket">
                  <p className="pass-card__label">Membre</p>
                  <h2 className="pass-card__name">{p.nom}</h2>
                  <p className="pass-card__price">{fcfa(p.prix)} <span>FCFA</span></p>
                </div>
                <ul className="pass-card__perks">
                  {p.avantages.map((a) => (
                    <li key={a}>{a}{p.carteAuxPlayoffs && a.startsWith("Carte de membre") ? " *" : ""}</li>
                  ))}
                </ul>
                <Link href={`/abonnement/souscrire?pass=${p.id}`} className="btn white arrow pass-card__cta">Choisir ce pass</Link>
              </article>
            ))}
          </div>
          <p className="academy-note">* Cartes disponibles à partir des playoffs.</p>

          <div style={{ height: 60 }} aria-hidden="true" />
          <h2 className="wp-block-heading">Comment devenir membre</h2>
          <ol className="academy-steps">
            <li>Choisissez votre pass et remplissez vos coordonnées.</li>
            <li>Payez en ligne : Wave, Orange Money, carte bancaire…</li>
            <li>Recevez aussitôt votre carte de membre virtuelle par e-mail, avec son QR code.</li>
          </ol>
          <p className="academy-note">
            Une question ? Contactez le club au <a href={CLUB_TELEPHONE_LIEN}>{CLUB_TELEPHONE}</a>.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
