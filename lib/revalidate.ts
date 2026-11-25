export type ContentKind = "actualite" | "categorie" | "match" | "pageLegale" | "joueur" | "partenaire" | "produit";
export type RevalidateTarget = [path: string] | [path: string, type: "page" | "layout"];

// Les pages publiques vivent dans le groupe de routes app/(site) : un motif dynamique
// doit inclure le groupe (cf. doc revalidatePath), les chemins littéraux non.
const ARTICLES: RevalidateTarget = ["/(site)/actualites/[slug]", "page"];

const EFFECTIF_PATH: Record<string, string> = {
  masculine: "/effectif-masculin",
  feminine: "/effectif-feminin",
};

const ALL_PUBLIC_PAGES: RevalidateTarget[] = [
  ["/"],
  ["/actualites"],
  ARTICLES,
  ["/effectif-masculin"],
  ["/effectif-feminin"],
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
      return [["/"], ["/actualites"], ARTICLES];
    case "match":
    case "produit":
      return [["/"]];
    case "pageLegale":
      return variant ? [[`/${variant}`]] : [["/confidentialite"], ["/mentions-legales"]];
    case "joueur":
      return variant && EFFECTIF_PATH[variant] ? [[EFFECTIF_PATH[variant]]] : Object.values(EFFECTIF_PATH).map((p) => [p] as RevalidateTarget);
    case "partenaire":
      // Les logos sont aussi dans le pied de page, présent partout.
      return ALL_PUBLIC_PAGES;
  }
}
