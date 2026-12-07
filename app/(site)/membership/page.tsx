import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WavePayment from "@/components/WavePayment";
import { CLUB_TELEPHONE, CLUB_TELEPHONE_LIEN, whatsappMessage } from "@/lib/club-contact";

export const metadata: Metadata = {
  title: "Membership - Abidjan Basketball Club",
  description: "Les pass membres de l'Abidjan Basketball Club pour la saison 2026-27 : rejoignez notre Fight Club.",
};

type Pass = { nom: string; prix: string; couleur: string; avantages: string[]; carteAuxPlayoffs?: boolean };

const RABAIS = "Accès aux rabais exclusifs auprès de notre réseau de partenaires";
const NETWORKING = "Invitation aux événements de networking Sports & Business";
const SPEAKER = "Invitation à être speaker à un des événements de networking Sports & Business";

const PASS: Pass[] = [
  { nom: "Communauté", prix: "10 000", couleur: "#1f8a4c", avantages: ["E-carte de membre personnalisée", "1 t-shirt basique ABC"] },
  {
    nom: "Commando", prix: "35 000", couleur: "#3b3bd1",
    avantages: ["E-carte de membre personnalisée", "1 casquette ABC", "1 t-shirt basique ABC", RABAIS],
  },
  {
    nom: "ABC Queens", prix: "50 000", couleur: "#e3262b",
    avantages: ["Carte de membre personnalisée", "1 casquette ABC", "1 t-shirt ABC x Flexx (manches longues ou polo)", RABAIS],
  },
  {
    nom: "Fighters", prix: "100 000", couleur: "#e3262b",
    avantages: [
      "Carte de membre personnalisée", "1 casquette ABC", "1 t-shirt ABC x Flexx (manches longues ou polo)",
      "1 maillot dédicacé par un Fighter", "2 tickets catégorie 2 pour un match de playoffs (hors finale)", RABAIS,
    ],
  },
  {
    nom: "Bronze", prix: "250 000", couleur: "#c8732f",
    avantages: [
      "Carte de membre personnalisée", "2 casquettes ABC", "2 t-shirts ABC x Flexx (manches longues ou polo)",
      "1 maillot dédicacé par un Fighter", "4 tickets catégorie 1 pour un match de playoffs (hors finale)", RABAIS, NETWORKING,
    ],
  },
  {
    nom: "Argent", prix: "500 000", couleur: "#9a9a9a", carteAuxPlayoffs: true,
    avantages: [
      "Carte de membre personnalisée", "3 casquettes ABC", "3 t-shirts ABC x Flexx (manches longues ou polo)",
      "1 maillot ABC personnalisé", "4 tickets pour 2 matchs de playoffs (hors finale)", RABAIS, NETWORKING,
      "10 % de réduction sur l'ABC Academy",
    ],
  },
  {
    nom: "Or", prix: "1 000 000", couleur: "#b8913a", carteAuxPlayoffs: true,
    avantages: [
      "Carte de membre personnalisée", "5 casquettes ABC", "2 maillots ABC personnalisés", "Accès aux entraînements du club",
      "3 tickets VIP pour 2 matchs de playoffs", "Accès aux conférences de presse", RABAIS, SPEAKER,
      "20 % de réduction sur l'ABC Academy",
    ],
  },
  {
    nom: "Platinium", prix: "5 000 000", couleur: "#5b7cf0", carteAuxPlayoffs: true,
    avantages: [
      "Carte de membre personnalisée", "10 casquettes ABC", "5 maillots ABC personnalisés", "2 manches longues ABC personnalisées",
      "Accès aux entraînements du club", "5 tickets VIP pour 2 matchs de playoffs", "Photos avec les équipes de l'ABC",
      "Accès aux conférences de presse", RABAIS, SPEAKER, "20 % de réduction sur l'ABC Academy",
    ],
  },
];

export default function MembershipPage() {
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
              <article key={p.nom} className="pass-card" style={{ "--pass": p.couleur } as React.CSSProperties}>
                <div className="pass-card__ticket">
                  <p className="pass-card__label">Membre</p>
                  <h2 className="pass-card__name">{p.nom}</h2>
                  <p className="pass-card__price">{p.prix} <span>FCFA</span></p>
                </div>
                <ul className="pass-card__perks">
                  {p.avantages.map((a) => (
                    <li key={a}>{a}{p.carteAuxPlayoffs && a.startsWith("Carte de membre") ? " *" : ""}</li>
                  ))}
                </ul>
                <a
                  href={whatsappMessage(`Bonjour, je souhaite prendre le pass Membre ${p.nom} (${p.prix} FCFA) pour la saison 2026-27.`)}
                  target="_blank" rel="noopener" className="btn white arrow pass-card__cta"
                >
                  Choisir ce pass
                </a>
              </article>
            ))}
          </div>
          <p className="academy-note">* Cartes disponibles à partir des playoffs.</p>

          <div style={{ height: 60 }} aria-hidden="true" />
          <h2 className="wp-block-heading">Comment devenir membre</h2>
          <ol className="academy-steps">
            <li>Choisissez votre pass ci-dessus et contactez le club sur WhatsApp ou au <a href={CLUB_TELEPHONE_LIEN}>{CLUB_TELEPHONE}</a>.</li>
            <li>Réglez le montant du pass par Wave ou en espèces.</li>
            <li>Le club confirme votre adhésion et prépare votre carte de membre.</li>
          </ol>
          <WavePayment objet="pass membre ABC 2026-27" />
        </div>
      </main>
      <Footer />
    </>
  );
}
