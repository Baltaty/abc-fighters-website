// Règles de l'ABC Academy : catégories, tarifs et mois de la saison.

export const ACADEMY_SAISON = "2026-27";
// Mois couverts par les mensualités (de septembre à juin).
export const ACADEMY_PREMIER_MOIS = "2026-09";
export const ACADEMY_DERNIER_MOIS = "2027-06";

export type CategorieAcademy = "espoirs" | "juniors" | "cadets" | "minimes" | "benjamins" | "poussins";

export const CATEGORIES_ACADEMY: { id: CategorieAcademy; nom: string; ageMin: number; ageMax: number }[] = [
  { id: "espoirs", nom: "Espoirs", ageMin: 18, ageMax: 21 },
  { id: "juniors", nom: "Juniors", ageMin: 16, ageMax: 17 },
  { id: "cadets", nom: "Cadets", ageMin: 14, ageMax: 15 },
  { id: "minimes", nom: "Minimes", ageMin: 12, ageMax: 13 },
  { id: "benjamins", nom: "Benjamins", ageMin: 9, ageMax: 11 },
  { id: "poussins", nom: "Poussins", ageMin: 6, ageMax: 8 },
];

export const nomCategorie = (id: string) => CATEGORIES_ACADEMY.find((c) => c.id === id)?.nom ?? id;

// Catégories par année de naissance, comme en fédération : l'âge atteint dans l'année où la saison commence.
export function categoriePour(dateNaissance: string, saisonDebut = Number(ACADEMY_PREMIER_MOIS.slice(0, 4))): CategorieAcademy | null {
  const annee = Number(dateNaissance.slice(0, 4));
  if (!Number.isInteger(annee)) return null;
  const age = saisonDebut - annee;
  return CATEGORIES_ACADEMY.find((c) => age >= c.ageMin && age <= c.ageMax)?.id ?? null;
}

export type Seances = 1 | 2;

export function tarifs(categorie: CategorieAcademy, seances: Seances) {
  if (categorie === "espoirs") return { inscription: 30_000, mensualite: 10_000 };
  return { inscription: 50_000, mensualite: seances === 2 ? 45_000 : 30_000 };
}

// Premier paiement : frais d'inscription + mensualité du premier mois.
export function montantInscription(categorie: CategorieAcademy, seances: Seances) {
  const t = tarifs(categorie, seances);
  return t.inscription + t.mensualite;
}

// Mois « AAAA-MM » de la saison, à partir du mois d'inscription (ou du début de saison s'il est antérieur).
export function moisDeLaSaison(depuis: Date): string[] {
  const debutInscription = `${depuis.getUTCFullYear()}-${String(depuis.getUTCMonth() + 1).padStart(2, "0")}`;
  let courant = debutInscription > ACADEMY_PREMIER_MOIS ? debutInscription : ACADEMY_PREMIER_MOIS;
  const mois: string[] = [];
  while (courant <= ACADEMY_DERNIER_MOIS) {
    mois.push(courant);
    const [a, m] = courant.split("-").map(Number);
    courant = m === 12 ? `${a + 1}-01` : `${a}-${String(m + 1).padStart(2, "0")}`;
  }
  return mois;
}

export function libelleMois(mois: string) {
  const [a, m] = mois.split("-").map(Number);
  const s = new Date(Date.UTC(a, m - 1, 1)).toLocaleDateString("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export const formatFcfa = (n: number) => `${n.toLocaleString("fr-FR").replace(/ | /g, " ")} FCFA`;
