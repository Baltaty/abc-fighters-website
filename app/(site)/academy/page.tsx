import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Link from "next/link";
import { CLUB_TELEPHONE, CLUB_TELEPHONE_LIEN, whatsappMessage } from "@/lib/club-contact";

export const metadata: Metadata = {
  title: "ABC Academy - Abidjan Basketball Club",
  description: "Le centre de formation de l'Abidjan Basketball Club, ouvert aux jeunes de 7 à 21 ans : catégories, horaires, tarifs et inscription.",
};

const CATEGORIES = [
  { nom: "Espoirs", ages: "18 à 21 ans" },
  { nom: "Juniors", ages: "16 à 17 ans" },
  { nom: "Cadets", ages: "14 à 15 ans" },
  { nom: "Minimes", ages: "12 à 13 ans" },
  { nom: "Benjamins", ages: "9 à 11 ans" },
  { nom: "Poussins", ages: "6 à 8 ans" },
];

const HORAIRES = [
  { jour: "Mercredi", creneaux: [{ heure: "14h00 – 16h00", qui: "Espoirs et Juniors" }, { heure: "16h00 – 18h00", qui: "Cadets, Benjamins et Poussins" }] },
  { jour: "Vendredi", creneaux: [{ heure: "18h00 – 20h00", qui: "Toutes catégories" }] },
];

const TARIFS = [
  {
    titre: "Espoirs",
    sousTitre: "18 à 21 ans",
    lignes: [{ label: "Frais d'inscription", prix: "30 000 FCFA" }, { label: "Mensualité", prix: "10 000 FCFA" }],
  },
  {
    titre: "Juniors, Cadets et plus jeunes",
    sousTitre: "Jusqu'à 17 ans",
    lignes: [
      { label: "Frais d'inscription", prix: "50 000 FCFA" },
      { label: "Mensualité, 1 séance par semaine", prix: "30 000 FCFA" },
      { label: "Mensualité, 2 séances par semaine", prix: "45 000 FCFA" },
    ],
  },
];

export default function AcademyPage() {
  return (
    <>
      <Header />
      <main className="page academy">
        <section className="pbb-block page-title alignstretch center-align">
          <h1 className="shadow-title">ABC <strong>Academy</strong></h1>
        </section>

        <div className="alignwide" style={{ padding: "0 0 80px" }}>
          <p className="academy-lead">Centre de formation de l&apos;Abidjan Basketball Club. Former l&apos;élite de demain, au cœur d&apos;Abidjan.</p>

          <h2 className="wp-block-heading">Bienvenue</h2>
          <p>
            L&apos;ABC Academy est le centre de formation officiel de l&apos;Abidjan Basketball Club. Ouverte aux jeunes de 7 à 21 ans,
            elle permet à chaque joueur de progresser avec un encadrement technique de haut niveau et de participer aux
            compétitions jeunes de la saison 2026-27.
          </p>
          <div className="academy-cta">
            <Link href="/academy/inscription" className="btn white arrow">Inscrire mon enfant</Link>
            <Link href="/espace" className="btn border">Mon espace</Link>
          </div>

          <div style={{ height: 60 }} aria-hidden="true" />
          <h2 className="wp-block-heading">Notre encadrement</h2>
          <div className="academy-grid academy-grid--2">
            <div className="academy-card">
              <p className="academy-card__title">Chérif Diallo</p>
              <p>Directeur Technique de l&apos;ABC Fighters et ancien coach de la NBA Academy.</p>
            </div>
            <div className="academy-card">
              <p className="academy-card__title">Thoms N&apos;Da</p>
              <p>Directeur Développement Technique.</p>
            </div>
          </div>

          <div style={{ height: 60 }} aria-hidden="true" />
          <h2 className="wp-block-heading">Nos catégories</h2>
          <div className="academy-grid academy-grid--3">
            {CATEGORIES.map((c) => (
              <div key={c.nom} className="academy-card academy-card--center">
                <p className="academy-card__title">{c.nom}</p>
                <p className="academy-card__meta">{c.ages}</p>
              </div>
            ))}
          </div>
          <p className="academy-note">
            Les joueurs sont regroupés principalement par âge, avec quelques exceptions selon les règles de la Fédération
            Ivoirienne de Basketball.
          </p>

          <div style={{ height: 60 }} aria-hidden="true" />
          <h2 className="wp-block-heading">Où et quand ?</h2>
          <p>Les entraînements ont lieu au <strong>Palais des Sports de Treichville</strong>, Abidjan.</p>
          <div className="academy-grid academy-grid--2">
            {HORAIRES.map((h) => (
              <div key={h.jour} className="academy-card">
                <p className="academy-card__title">Chaque {h.jour.toLowerCase()}</p>
                <ul className="academy-list">
                  {h.creneaux.map((c) => (
                    <li key={c.heure}><strong>{c.heure}</strong> : {c.qui}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="academy-note">
            Les horaires peuvent être modifiés selon la disponibilité des salles. Toute modification est annoncée dans le groupe WhatsApp.
          </p>

          <div style={{ height: 60 }} aria-hidden="true" />
          <h2 className="wp-block-heading">Tarifs</h2>
          <div className="academy-grid academy-grid--2">
            {TARIFS.map((t) => (
              <div key={t.titre} className="academy-card">
                <p className="academy-card__title">{t.titre}</p>
                <p className="academy-card__meta">{t.sousTitre}</p>
                <ul className="academy-prices">
                  {t.lignes.map((l) => (
                    <li key={l.label}><span>{l.label}</span><strong>{l.prix}</strong></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="academy-note">
            Les frais d&apos;inscription et les mensualités couvrent notamment la visite médicale, le flocage des maillots et les
            licences. Les mensualités sont à régler en début de mois.
          </p>

          <div style={{ height: 60 }} aria-hidden="true" />
          <h2 className="wp-block-heading">Comment s&apos;inscrire</h2>
          <ol className="academy-steps">
            <li>
              Remplissez la <Link href="/academy/inscription">fiche d&apos;inscription en ligne</Link> et créez votre espace.
            </li>
            <li>Ajoutez une copie de la pièce d&apos;identité, de la carte scolaire ou de l&apos;extrait de naissance.</li>
            <li>Réglez en ligne les frais d&apos;inscription et la première mensualité.</li>
            <li>Fournissez une photo d&apos;identité physique lors du premier entraînement.</li>
          </ol>
          <p className="academy-note">
            Pour les joueurs venant d&apos;un autre club, une lettre de libération est nécessaire pour la qualification de la licence.
            Pour les Espoirs (18-21 ans), les qualifications pour participer au championnat ont une date limite fixée par la fédération.
          </p>

          <div style={{ height: 60 }} aria-hidden="true" id="paiement" />
          <h2 className="wp-block-heading">Paiement</h2>
          <div className="academy-grid academy-grid--2">
            <div className="academy-card">
              <p className="academy-card__title">À l&apos;inscription</p>
              <p>Les frais d&apos;inscription et la première mensualité se règlent en ligne à la fin du formulaire : Wave, Orange Money, carte bancaire…</p>
            </div>
            <div className="academy-card">
              <p className="academy-card__title">Chaque mois</p>
              <p>Les mensualités se règlent depuis <Link href="/espace">votre espace</Link>, où vous suivez aussi les mois déjà payés. Le paiement en espèces reste possible sur place.</p>
            </div>
          </div>

          <div style={{ height: 60 }} aria-hidden="true" />
          <h2 className="wp-block-heading">Contact</h2>
          <p>
            Téléphone et WhatsApp : <a href={CLUB_TELEPHONE_LIEN}>{CLUB_TELEPHONE}</a>
            {" · "}
            <a href={whatsappMessage("Bonjour, je souhaite des informations sur l'ABC Academy.")} target="_blank" rel="noopener">Écrire sur WhatsApp</a>
          </p>
          <p className="academy-final">Places limitées. Inscrivez votre enfant dès maintenant !</p>
          <div className="academy-cta">
            <Link href="/academy/inscription" className="btn white arrow">Inscrire mon enfant</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
