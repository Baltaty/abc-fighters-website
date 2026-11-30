export type ContentKind =
  | "actualite"
  | "categorie"
  | "match"
  | "adversaire"
  | "pageLegale"
  | "joueur"
  | "partenaire"
  | "produit"
  | "legende"
  | "reseau"
  | "reglages";
export type RevalidateTarget = [path: string] | [path: string, type: "page" | "layout"];

// Les pages publiques vivent dans le groupe de routes app/(site) : un motif dynamique
// doit inclure le groupe (cf. doc revalidatePath), les chemins littéraux non.
const ARTICLES: RevalidateTarget = ["/(site)/actualites/[slug]", "page"];

export const EFFECTIF_PATH = {
  masculine: "/effectif-masculin",
  feminine: "/effectif-feminin",
  espoir: "/effectif-espoir",
} as const;

// Saison courante sur /effectif-xxx, saisons passées sur /effectif-xxx/[saison].
function effectif(path: string): RevalidateTarget[] {
  return [[path], [`/(site)${path}/[saison]`, "page"]];
}

const ALL_EFFECTIFS = Object.values(EFFECTIF_PATH).flatMap(effectif);

const ALL_PUBLIC_PAGES: RevalidateTarget[] = [
  ["/"],
  ["/actualites"],
  ARTICLES,
  ["/abc-cares"],
  ...ALL_EFFECTIFS,
  ["/partenaires"],
  ["/histoire"],
  ["/contact"],
  ["/mentions-legales"],
  ["/confidentialite"],
];

// Pages à régénérer quand un contenu change (remplace le webhook Sanity).
export function pathsFor(kind: ContentKind, variant?: string): RevalidateTarget[] {
  switch (kind) {
    case "actualite":
    case "categorie":
      return [["/"], ["/actualites"], ARTICLES, ["/abc-cares"]];
    case "match":
    case "adversaire":
    case "produit":
      return [["/"]];
    case "pageLegale":
      return variant ? [[`/${variant}`]] : [["/confidentialite"], ["/mentions-legales"]];
    case "joueur":
      return variant && variant in EFFECTIF_PATH ? effectif(EFFECTIF_PATH[variant as keyof typeof EFFECTIF_PATH]) : ALL_EFFECTIFS;
    case "legende":
      return [["/histoire"]];
    case "partenaire":
    case "reseau":
    case "reglages":
      // Logo, réseaux et partenaires sont dans l'en-tête ou le pied de page, présents partout.
      return ALL_PUBLIC_PAGES;
  }
}
