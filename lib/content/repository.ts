import { and, asc, desc, eq, ne, sql, like, or, max } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  actualites,
  categories,
  matchs,
  pagesLegales,
  joueurs,
  partenaires,
  produits,
  type Equipe,
  type PageLegaleType,
} from "@/lib/db/schema";
import { slugify } from "@/lib/slug";

// ─── Actualités ──────────────────────────────────────────────────────────────

const actualiteColumns = {
  id: actualites.id,
  titre: actualites.titre,
  slug: actualites.slug,
  date: actualites.date,
  resume: actualites.resume,
  imageUrl: actualites.imageUrl,
  publie: actualites.publie,
  categorieId: actualites.categorieId,
  categorie: categories.titre,
};

export type ActualiteListItem = Awaited<ReturnType<typeof getActualites>>[number];

export async function getActualites(opts: { limit?: number; excludeSlug?: string; includeDrafts?: boolean } = {}) {
  const filters = [];
  if (!opts.includeDrafts) filters.push(eq(actualites.publie, true));
  if (opts.excludeSlug) filters.push(ne(actualites.slug, opts.excludeSlug));
  const q = getDb()
    .select(actualiteColumns)
    .from(actualites)
    .leftJoin(categories, eq(actualites.categorieId, categories.id))
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(desc(actualites.date), desc(actualites.id));
  return opts.limit ? q.limit(opts.limit) : q;
}

export async function getActualiteBySlug(slug: string) {
  const [row] = await getDb()
    .select({ ...actualiteColumns, contenu: actualites.contenu })
    .from(actualites)
    .leftJoin(categories, eq(actualites.categorieId, categories.id))
    .where(and(eq(actualites.slug, slug), eq(actualites.publie, true)))
    .limit(1);
  return row ?? null;
}

export async function getActualiteById(id: number) {
  const [row] = await getDb().select().from(actualites).where(eq(actualites.id, id)).limit(1);
  return row ?? null;
}

async function uniqueSlug(base: string, excludeId?: number): Promise<string> {
  const root = slugify(base) || "actualite";
  const rows = await getDb()
    .select({ slug: actualites.slug })
    .from(actualites)
    .where(
      and(
        or(eq(actualites.slug, root), like(actualites.slug, `${root}-%`)),
        excludeId ? ne(actualites.id, excludeId) : undefined,
      ),
    );
  const taken = new Set(rows.map((r) => r.slug));
  if (!taken.has(root)) return root;
  let n = 2;
  while (taken.has(`${root}-${n}`)) n++;
  return `${root}-${n}`;
}

export type ActualiteInput = {
  id?: number;
  titre: string;
  slug?: string;
  date: Date;
  categorieId?: number | null;
  imageUrl?: string | null;
  resume?: string | null;
  contenu?: string;
  publie?: boolean;
};

export async function saveActualite(input: ActualiteInput) {
  const { id, ...data } = input;
  const slug = await uniqueSlug(data.slug?.trim() || data.titre, id);
  const values = { ...data, slug };
  if (id) {
    const [row] = await getDb().update(actualites).set(values).where(eq(actualites.id, id)).returning();
    return row;
  }
  const [row] = await getDb().insert(actualites).values(values).returning();
  return row;
}

export async function deleteActualite(id: number) {
  await getDb().delete(actualites).where(eq(actualites.id, id));
}

// ─── Catégories ──────────────────────────────────────────────────────────────

export async function getCategories() {
  return getDb().select().from(categories).orderBy(asc(categories.titre));
}

export async function saveCategorie(input: { id?: number; titre: string }) {
  if (input.id) {
    const [row] = await getDb().update(categories).set({ titre: input.titre }).where(eq(categories.id, input.id)).returning();
    return row;
  }
  const [row] = await getDb().insert(categories).values({ titre: input.titre }).returning();
  return row;
}

export async function deleteCategorie(id: number) {
  await getDb().delete(categories).where(eq(categories.id, id));
}

// ─── Matchs ──────────────────────────────────────────────────────────────────

export type MatchInput = {
  id?: number;
  competition: string;
  date: Date;
  domicile: string;
  exterieur: string;
  logoDomicileUrl?: string | null;
  logoExterieurUrl?: string | null;
  lieu?: string | null;
  lienBilletterie?: string | null;
  diffusionLabel?: string | null;
  diffusionUrl?: string | null;
};

export async function getMatchsAdmin() {
  return getDb().select().from(matchs).orderBy(desc(matchs.date));
}

export async function getMatchById(id: number) {
  const [row] = await getDb().select().from(matchs).where(eq(matchs.id, id)).limit(1);
  return row ?? null;
}

// Forme attendue par les composants du site (compte à rebours, slider).
export async function getMatchs() {
  const rows = await getDb().select().from(matchs).orderBy(asc(matchs.date), asc(matchs.id));
  return rows.map((m) => ({
    id: m.id,
    competition: m.competition,
    date: m.date.toISOString(),
    domicile: m.domicile,
    exterieur: m.exterieur,
    logoDomicileUrl: m.logoDomicileUrl ?? undefined,
    logoExterieurUrl: m.logoExterieurUrl ?? undefined,
    lieu: m.lieu ?? undefined,
    lienBilletterie: m.lienBilletterie ?? undefined,
    lienDiffusion: m.diffusionLabel && m.diffusionUrl ? { label: m.diffusionLabel, href: m.diffusionUrl } : undefined,
  }));
}

export type PublicMatch = Awaited<ReturnType<typeof getMatchs>>[number];

export async function saveMatch(input: MatchInput) {
  const { id, ...values } = input;
  if (id) {
    const [row] = await getDb().update(matchs).set(values).where(eq(matchs.id, id)).returning();
    return row;
  }
  const [row] = await getDb().insert(matchs).values(values).returning();
  return row;
}

export async function deleteMatch(id: number) {
  await getDb().delete(matchs).where(eq(matchs.id, id));
}

// ─── Pages légales ───────────────────────────────────────────────────────────

export async function getPageLegale(type: PageLegaleType) {
  const [row] = await getDb().select().from(pagesLegales).where(eq(pagesLegales.type, type)).limit(1);
  return row ?? null;
}

export async function savePageLegale(type: PageLegaleType, contenu: string) {
  await getDb()
    .insert(pagesLegales)
    .values({ type, contenu })
    .onConflictDoUpdate({ target: pagesLegales.type, set: { contenu, updatedAt: new Date() } });
}

// ─── Listes ordonnées : joueurs, partenaires, produits ───────────────────────

const orderedTables = { joueur: joueurs, partenaire: partenaires, produit: produits } as const;
export type OrderedKind = keyof typeof orderedTables;

async function nextOrdre(kind: OrderedKind, equipe?: Equipe) {
  const table = orderedTables[kind];
  const [row] = await getDb()
    .select({ value: max(table.ordre) })
    .from(table)
    .where(kind === "joueur" && equipe ? eq(joueurs.equipe, equipe) : undefined);
  return (row?.value ?? 0) + 1;
}

export async function reorder(kind: OrderedKind, ids: number[]) {
  const table = orderedTables[kind];
  await getDb().transaction(async (tx) => {
    for (const [i, id] of ids.entries()) {
      await tx.update(table).set({ ordre: i + 1 }).where(eq(table.id, id));
    }
  });
}

export async function getJoueurs(equipe?: Equipe) {
  return getDb()
    .select()
    .from(joueurs)
    .where(equipe ? eq(joueurs.equipe, equipe) : undefined)
    .orderBy(asc(joueurs.equipe), asc(joueurs.ordre), asc(joueurs.id));
}

export async function getJoueurById(id: number) {
  const [row] = await getDb().select().from(joueurs).where(eq(joueurs.id, id)).limit(1);
  return row ?? null;
}

export type JoueurInput = {
  id?: number;
  equipe: Equipe;
  nom: string;
  numero?: number | null;
  poste?: string | null;
  photoUrl?: string | null;
  ordre?: number;
};

export async function saveJoueur(input: JoueurInput) {
  const { id, ...values } = input;
  if (id) {
    const [row] = await getDb().update(joueurs).set(values).where(eq(joueurs.id, id)).returning();
    return row;
  }
  const ordre = values.ordre ?? (await nextOrdre("joueur", values.equipe));
  const [row] = await getDb().insert(joueurs).values({ ...values, ordre }).returning();
  return row;
}

export async function deleteJoueur(id: number) {
  const [row] = await getDb().delete(joueurs).where(eq(joueurs.id, id)).returning({ equipe: joueurs.equipe });
  return row ?? null;
}

export async function getPartenaires() {
  return getDb().select().from(partenaires).orderBy(asc(partenaires.ordre), asc(partenaires.id));
}

export async function getPartenaireById(id: number) {
  const [row] = await getDb().select().from(partenaires).where(eq(partenaires.id, id)).limit(1);
  return row ?? null;
}

export type PartenaireInput = { id?: number; nom: string; lien?: string | null; logoUrl: string; ordre?: number };

export async function savePartenaire(input: PartenaireInput) {
  const { id, ...values } = input;
  if (id) {
    const [row] = await getDb().update(partenaires).set(values).where(eq(partenaires.id, id)).returning();
    return row;
  }
  const ordre = values.ordre ?? (await nextOrdre("partenaire"));
  const [row] = await getDb().insert(partenaires).values({ ...values, ordre }).returning();
  return row;
}

export async function deletePartenaire(id: number) {
  await getDb().delete(partenaires).where(eq(partenaires.id, id));
}

export async function getProduits() {
  return getDb().select().from(produits).orderBy(asc(produits.ordre), asc(produits.id));
}

export async function getProduitById(id: number) {
  const [row] = await getDb().select().from(produits).where(eq(produits.id, id)).limit(1);
  return row ?? null;
}

export type ProduitInput = { id?: number; titre: string; lien: string; imageUrl: string; tags?: string[]; ordre?: number };

export async function saveProduit(input: ProduitInput) {
  const { id, ...values } = input;
  if (id) {
    const [row] = await getDb().update(produits).set(values).where(eq(produits.id, id)).returning();
    return row;
  }
  const ordre = values.ordre ?? (await nextOrdre("produit"));
  const [row] = await getDb().insert(produits).values({ ...values, ordre }).returning();
  return row;
}

export async function deleteProduit(id: number) {
  await getDb().delete(produits).where(eq(produits.id, id));
}

// ─── Tableau de bord ─────────────────────────────────────────────────────────

export async function getCounts() {
  const db = getDb();
  const count = sql<number>`count(*)::int`;
  const [[a], [m], [j], [p], [pr]] = await Promise.all([
    db.select({ n: count }).from(actualites),
    db.select({ n: count }).from(matchs).where(sql`${matchs.date} >= now()`),
    db.select({ n: count }).from(joueurs),
    db.select({ n: count }).from(partenaires),
    db.select({ n: count }).from(produits),
  ]);
  return { actualites: a.n, matchsAVenir: m.n, joueurs: j.n, partenaires: p.n, produits: pr.n };
}
