// Pass membres (abonnements) de la saison 2026-27.

export const ABONNEMENT_SAISON = "2026-27";

export type PassId = "communaute" | "commando" | "queens" | "fighters" | "bronze" | "argent" | "or" | "platinium";
export type Pass = { id: PassId; nom: string; prix: number; couleur: string; avantages: string[]; carteAuxPlayoffs?: boolean };

const RABAIS = "Accès aux rabais exclusifs auprès de notre réseau de partenaires";
const NETWORKING = "Invitation aux événements de networking Sports & Business";
const SPEAKER = "Invitation à être speaker à un des événements de networking Sports & Business";

export const PASS: Pass[] = [
  { id: "communaute", nom: "Communauté", prix: 10_000, couleur: "#1f8a4c", avantages: ["E-carte de membre personnalisée", "1 t-shirt basique ABC"] },
  {
    id: "commando", nom: "Commando", prix: 35_000, couleur: "#3b3bd1",
    avantages: ["E-carte de membre personnalisée", "1 casquette ABC", "1 t-shirt basique ABC", RABAIS],
  },
  {
    id: "queens", nom: "ABC Queens", prix: 50_000, couleur: "#e3262b",
    avantages: ["Carte de membre personnalisée", "1 casquette ABC", "1 t-shirt ABC x Flexx (manches longues ou polo)", RABAIS],
  },
  {
    id: "fighters", nom: "Fighters", prix: 100_000, couleur: "#e3262b",
    avantages: [
      "Carte de membre personnalisée", "1 casquette ABC", "1 t-shirt ABC x Flexx (manches longues ou polo)",
      "1 maillot dédicacé par un Fighter", "2 tickets catégorie 2 pour un match de playoffs (hors finale)", RABAIS,
    ],
  },
  {
    id: "bronze", nom: "Bronze", prix: 250_000, couleur: "#c8732f",
    avantages: [
      "Carte de membre personnalisée", "2 casquettes ABC", "2 t-shirts ABC x Flexx (manches longues ou polo)",
      "1 maillot dédicacé par un Fighter", "4 tickets catégorie 1 pour un match de playoffs (hors finale)", RABAIS, NETWORKING,
    ],
  },
  {
    id: "argent", nom: "Argent", prix: 500_000, couleur: "#9a9a9a", carteAuxPlayoffs: true,
    avantages: [
      "Carte de membre personnalisée", "3 casquettes ABC", "3 t-shirts ABC x Flexx (manches longues ou polo)",
      "1 maillot ABC personnalisé", "4 tickets pour 2 matchs de playoffs (hors finale)", RABAIS, NETWORKING,
      "10 % de réduction sur l'ABC Academy",
    ],
  },
  {
    id: "or", nom: "Or", prix: 1_000_000, couleur: "#b8913a", carteAuxPlayoffs: true,
    avantages: [
      "Carte de membre personnalisée", "5 casquettes ABC", "2 maillots ABC personnalisés", "Accès aux entraînements du club",
      "3 tickets VIP pour 2 matchs de playoffs", "Accès aux conférences de presse", RABAIS, SPEAKER,
      "20 % de réduction sur l'ABC Academy",
    ],
  },
  {
    id: "platinium", nom: "Platinium", prix: 5_000_000, couleur: "#5b7cf0", carteAuxPlayoffs: true,
    avantages: [
      "Carte de membre personnalisée", "10 casquettes ABC", "5 maillots ABC personnalisés", "2 manches longues ABC personnalisées",
      "Accès aux entraînements du club", "5 tickets VIP pour 2 matchs de playoffs", "Photos avec les équipes de l'ABC",
      "Accès aux conférences de presse", RABAIS, SPEAKER, "20 % de réduction sur l'ABC Academy",
    ],
  },
];

export const passParId = (id: string) => PASS.find((p) => p.id === id) ?? null;

// Numéro affiché sur la carte : ABC-2627-0042.
export const numeroMembre = (id: number, saison = ABONNEMENT_SAISON) => `ABC-${saison.replace("-", "").slice(2)}-${String(id).padStart(4, "0")}`;
