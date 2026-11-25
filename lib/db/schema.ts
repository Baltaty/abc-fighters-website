import { pgTable, serial, text, timestamp, integer, boolean, pgEnum, index, uniqueIndex } from "drizzle-orm/pg-core";

export const equipeEnum = pgEnum("equipe", ["masculine", "feminine"]);
export const pageLegaleTypeEnum = pgEnum("page_legale_type", ["confidentialite", "mentions-legales"]);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
};

export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  nom: text("nom").notNull(),
  passwordHash: text("password_hash").notNull(),
  // Incrémentée à chaque changement de mot de passe : invalide toutes les sessions ouvertes.
  sessionVersion: integer("session_version").notNull().default(0),
  ...timestamps,
});

// Échecs de connexion récents, pour limiter les tentatives par e-mail et par adresse IP.
export const loginFailures = pgTable(
  "login_failures",
  {
    id: serial("id").primaryKey(),
    email: text("email").notNull(),
    ip: text("ip").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("login_failures_email_idx").on(t.email, t.createdAt), index("login_failures_ip_idx").on(t.ip, t.createdAt)],
);

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  titre: text("titre").notNull().unique(),
  ...timestamps,
});

export const actualites = pgTable(
  "actualites",
  {
    id: serial("id").primaryKey(),
    titre: text("titre").notNull(),
    slug: text("slug").notNull(),
    date: timestamp("date", { withTimezone: true }).notNull(),
    categorieId: integer("categorie_id").references(() => categories.id, { onDelete: "set null" }),
    imageUrl: text("image_url"),
    resume: text("resume"),
    contenu: text("contenu").notNull().default(""),
    publie: boolean("publie").notNull().default(true),
    ...timestamps,
  },
  (t) => [uniqueIndex("actualites_slug_idx").on(t.slug), index("actualites_date_idx").on(t.date)],
);

export const matchs = pgTable(
  "matchs",
  {
    id: serial("id").primaryKey(),
    competition: text("competition").notNull(),
    date: timestamp("date", { withTimezone: true }).notNull(),
    domicile: text("domicile").notNull(),
    exterieur: text("exterieur").notNull(),
    logoDomicileUrl: text("logo_domicile_url"),
    logoExterieurUrl: text("logo_exterieur_url"),
    lieu: text("lieu"),
    lienBilletterie: text("lien_billetterie"),
    diffusionLabel: text("diffusion_label"),
    diffusionUrl: text("diffusion_url"),
    ...timestamps,
  },
  (t) => [index("matchs_date_idx").on(t.date)],
);

export const pagesLegales = pgTable("pages_legales", {
  type: pageLegaleTypeEnum("type").primaryKey(),
  contenu: text("contenu").notNull().default(""),
  ...timestamps,
});

export const joueurs = pgTable(
  "joueurs",
  {
    id: serial("id").primaryKey(),
    equipe: equipeEnum("equipe").notNull(),
    nom: text("nom").notNull(),
    numero: integer("numero"),
    poste: text("poste"),
    photoUrl: text("photo_url"),
    ordre: integer("ordre").notNull().default(0),
    ...timestamps,
  },
  (t) => [index("joueurs_equipe_ordre_idx").on(t.equipe, t.ordre)],
);

export const partenaires = pgTable("partenaires", {
  id: serial("id").primaryKey(),
  nom: text("nom").notNull(),
  lien: text("lien"),
  logoUrl: text("logo_url").notNull(),
  ordre: integer("ordre").notNull().default(0),
  ...timestamps,
});

export const produits = pgTable("produits", {
  id: serial("id").primaryKey(),
  titre: text("titre").notNull(),
  lien: text("lien").notNull(),
  imageUrl: text("image_url").notNull(),
  tags: text("tags").array().notNull().default([]),
  ordre: integer("ordre").notNull().default(0),
  ...timestamps,
});

export type Actualite = typeof actualites.$inferSelect;
export type Categorie = typeof categories.$inferSelect;
export type Match = typeof matchs.$inferSelect;
export type PageLegale = typeof pagesLegales.$inferSelect;
export type Joueur = typeof joueurs.$inferSelect;
export type Partenaire = typeof partenaires.$inferSelect;
export type Produit = typeof produits.$inferSelect;
export type AdminUser = typeof adminUsers.$inferSelect;
export type Equipe = (typeof equipeEnum.enumValues)[number];
export type PageLegaleType = (typeof pageLegaleTypeEnum.enumValues)[number];
