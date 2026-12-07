import { pgTable, serial, text, timestamp, integer, boolean, pgEnum, index, uniqueIndex, date, jsonb, customType } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const equipeEnum = pgEnum("equipe", ["masculine", "feminine", "espoir"]);
export const partenaireTypeEnum = pgEnum("partenaire_type", ["partenaire", "equipementier"]);
export const heroMediaTypeEnum = pgEnum("hero_media_type", ["video", "image"]);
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
    // Point de cadrage choisi dans l'admin (« 50% 30% ») : zone gardée visible quand l'image est rognée.
    imagePosition: text("image_position"),
    resume: text("resume"),
    contenu: text("contenu").notNull().default(""),
    publie: boolean("publie").notNull().default(true),
    ...timestamps,
  },
  (t) => [uniqueIndex("actualites_slug_idx").on(t.slug), index("actualites_date_idx").on(t.date)],
);

// Équipes adverses : saisies une fois (nom + logo), puis choisies dans le formulaire des matchs.
export const adversaires = pgTable("adversaires", {
  id: serial("id").primaryKey(),
  nom: text("nom").notNull().unique(),
  logoUrl: text("logo_url"),
  ...timestamps,
});

export const matchs = pgTable(
  "matchs",
  {
    id: serial("id").primaryKey(),
    competition: text("competition").notNull(),
    // Vide tant que la date n'est pas fixée (championnat aux dates mouvantes).
    date: timestamp("date", { withTimezone: true }),
    journee: integer("journee"),
    // Équipe ABC et adversaire choisis dans l'admin. Les noms et logos ci-dessous en sont
    // déduits à l'enregistrement, et suivent les modifications de l'adversaire.
    equipe: equipeEnum("equipe"),
    adversaireId: integer("adversaire_id").references(() => adversaires.id, { onDelete: "set null" }),
    abcDomicile: boolean("abc_domicile").notNull().default(true),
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
    // Saison sportive « 2025-2026 » : un joueur présent plusieurs saisons a une ligne par saison.
    saison: text("saison").notNull(),
    nom: text("nom").notNull(),
    numero: integer("numero"),
    poste: text("poste"),
    photoUrl: text("photo_url"),
    ordre: integer("ordre").notNull().default(0),
    ...timestamps,
  },
  (t) => [index("joueurs_equipe_saison_ordre_idx").on(t.equipe, t.saison, t.ordre)],
);

export const partenaires = pgTable("partenaires", {
  id: serial("id").primaryKey(),
  type: partenaireTypeEnum("type").notNull().default("partenaire"),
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

// Légendes du club, affichées dans la page Histoire.
export const hallOfFame = pgTable("hall_of_fame", {
  id: serial("id").primaryKey(),
  nom: text("nom").notNull(),
  periode: text("periode"),
  titre: text("titre"),
  description: text("description"),
  photoUrl: text("photo_url"),
  ordre: integer("ordre").notNull().default(0),
  ...timestamps,
});

export const reseauxSociaux = pgTable("reseaux_sociaux", {
  id: serial("id").primaryKey(),
  reseau: text("reseau").notNull(),
  url: text("url").notNull(),
  ordre: integer("ordre").notNull().default(0),
  ...timestamps,
});

// Réglages généraux du site : une seule ligne (id = 1).
export const reglages = pgTable("reglages", {
  id: integer("id").primaryKey().default(1),
  logoUrl: text("logo_url"),
  heroMediaUrl: text("hero_media_url"),
  heroMediaType: heroMediaTypeEnum("hero_media_type").notNull().default("video"),
  saisonCourante: text("saison_courante").notNull().default("2025-2026"),
  abcCaresCategorieId: integer("abc_cares_categorie_id").references(() => categories.id, { onDelete: "set null" }),
  abcCaresIntro: text("abc_cares_intro"),
  ...timestamps,
});

// ——— ABC Academy, abonnements et paiements ———

export const inscriptionStatutEnum = pgEnum("inscription_statut", ["en_attente_paiement", "inscrit", "annule"]);
export const abonneStatutEnum = pgEnum("abonne_statut", ["en_attente_paiement", "actif", "annule"]);
export const paiementObjetEnum = pgEnum("paiement_objet", ["academy_inscription", "academy_mensualite", "abonnement"]);
export const paiementStatutEnum = pgEnum("paiement_statut", ["en_attente", "reussi", "echoue"]);

const bytea = customType<{ data: Buffer; driverData: Buffer }>({ dataType: () => "bytea" });

// Compte d'un parent (ou d'un joueur majeur) : suit les inscriptions et paie les mensualités.
export const comptes = pgTable("comptes", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  nom: text("nom").notNull(),
  telephone: text("telephone").notNull(),
  passwordHash: text("password_hash").notNull(),
  sessionVersion: integer("session_version").notNull().default(0),
  ...timestamps,
});

export const academyInscriptions = pgTable(
  "academy_inscriptions",
  {
    id: serial("id").primaryKey(),
    compteId: integer("compte_id").notNull().references(() => comptes.id, { onDelete: "cascade" }),
    saison: text("saison").notNull(),
    statut: inscriptionStatutEnum("statut").notNull().default("en_attente_paiement"),
    nomJoueur: text("nom_joueur").notNull(),
    dateNaissance: date("date_naissance").notNull(),
    nationalite: text("nationalite").notNull(),
    sexe: text("sexe").notNull(),
    commune: text("commune").notNull(),
    etablissement: text("etablissement").notNull(),
    ancienClub: text("ancien_club"),
    niveau: text("niveau").notNull(),
    tailleMaillot: text("taille_maillot").notNull(),
    contact: text("contact").notNull(),
    email: text("email").notNull(),
    responsableNom: text("responsable_nom"),
    responsableLien: text("responsable_lien"),
    responsableTelephone: text("responsable_telephone"),
    autorisationCompetition: boolean("autorisation_competition").notNull().default(false),
    autorisationMedicale: boolean("autorisation_medicale").notNull().default(false),
    droitImage: boolean("droit_image").notNull().default(false),
    categorie: text("categorie").notNull(),
    seances: integer("seances").notNull().default(1),
    ...timestamps,
  },
  (t) => [index("academy_inscriptions_compte_idx").on(t.compteId)],
);

// Pièces jointes des inscriptions (identité, lettre de libération) : gardées en base, jamais publiques.
export const academyDocuments = pgTable("academy_documents", {
  id: serial("id").primaryKey(),
  inscriptionId: integer("inscription_id").notNull().references(() => academyInscriptions.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  nomFichier: text("nom_fichier").notNull(),
  contentType: text("content_type").notNull(),
  contenu: bytea("contenu").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const abonnes = pgTable("abonnes", {
  id: serial("id").primaryKey(),
  saison: text("saison").notNull(),
  pass: text("pass").notNull(),
  statut: abonneStatutEnum("statut").notNull().default("en_attente_paiement"),
  prenom: text("prenom").notNull(),
  nom: text("nom").notNull(),
  email: text("email").notNull(),
  telephone: text("telephone").notNull(),
  tailleTshirt: text("taille_tshirt"),
  numero: text("numero").unique(),
  // Identifiant secret de la carte virtuelle (lien et QR code).
  carteToken: text("carte_token").notNull().unique(),
  goodiesRemis: boolean("goodies_remis").notNull().default(false),
  payeLe: timestamp("paye_le", { withTimezone: true }),
  ...timestamps,
});

export const paiements = pgTable(
  "paiements",
  {
    id: serial("id").primaryKey(),
    reference: text("reference").notNull().unique(),
    objet: paiementObjetEnum("objet").notNull(),
    statut: paiementStatutEnum("statut").notNull().default("en_attente"),
    montant: integer("montant").notNull(),
    email: text("email").notNull(),
    inscriptionId: integer("inscription_id").references(() => academyInscriptions.id, { onDelete: "set null" }),
    mois: text("mois"),
    abonneId: integer("abonne_id").references(() => abonnes.id, { onDelete: "set null" }),
    canal: text("canal"),
    details: jsonb("details"),
    payeLe: timestamp("paye_le", { withTimezone: true }),
    ...timestamps,
  },
  (t) => [
    index("paiements_inscription_idx").on(t.inscriptionId),
    // Un mois ne peut être payé qu'une fois.
    uniqueIndex("paiements_mois_unique").on(t.inscriptionId, t.mois).where(sql`${t.statut} = 'reussi' and ${t.mois} is not null`),
  ],
);

export type Actualite = typeof actualites.$inferSelect;
export type Categorie = typeof categories.$inferSelect;
export type Match = typeof matchs.$inferSelect;
export type Adversaire = typeof adversaires.$inferSelect;
export type PageLegale = typeof pagesLegales.$inferSelect;
export type Joueur = typeof joueurs.$inferSelect;
export type Partenaire = typeof partenaires.$inferSelect;
export type Produit = typeof produits.$inferSelect;
export type Legende = typeof hallOfFame.$inferSelect;
export type ReseauSocial = typeof reseauxSociaux.$inferSelect;
export type Reglages = typeof reglages.$inferSelect;
export type PartenaireType = (typeof partenaireTypeEnum.enumValues)[number];
export type HeroMediaType = (typeof heroMediaTypeEnum.enumValues)[number];
export type AdminUser = typeof adminUsers.$inferSelect;
export type Equipe = (typeof equipeEnum.enumValues)[number];
export type PageLegaleType = (typeof pageLegaleTypeEnum.enumValues)[number];
export type Compte = typeof comptes.$inferSelect;
export type AcademyInscription = typeof academyInscriptions.$inferSelect;
export type Abonne = typeof abonnes.$inferSelect;
export type Paiement = typeof paiements.$inferSelect;
export type PaiementObjet = (typeof paiementObjetEnum.enumValues)[number];
