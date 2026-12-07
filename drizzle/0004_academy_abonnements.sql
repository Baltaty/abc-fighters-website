CREATE TYPE "public"."abonne_statut" AS ENUM('en_attente_paiement', 'actif', 'annule');--> statement-breakpoint
CREATE TYPE "public"."inscription_statut" AS ENUM('en_attente_paiement', 'inscrit', 'annule');--> statement-breakpoint
CREATE TYPE "public"."paiement_objet" AS ENUM('academy_inscription', 'academy_mensualite', 'abonnement');--> statement-breakpoint
CREATE TYPE "public"."paiement_statut" AS ENUM('en_attente', 'reussi', 'echoue');--> statement-breakpoint
CREATE TABLE "abonnes" (
	"id" serial PRIMARY KEY NOT NULL,
	"saison" text NOT NULL,
	"pass" text NOT NULL,
	"statut" "abonne_statut" DEFAULT 'en_attente_paiement' NOT NULL,
	"prenom" text NOT NULL,
	"nom" text NOT NULL,
	"email" text NOT NULL,
	"telephone" text NOT NULL,
	"taille_tshirt" text,
	"numero" text,
	"carte_token" text NOT NULL,
	"goodies_remis" boolean DEFAULT false NOT NULL,
	"paye_le" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "abonnes_numero_unique" UNIQUE("numero"),
	CONSTRAINT "abonnes_carte_token_unique" UNIQUE("carte_token")
);
--> statement-breakpoint
CREATE TABLE "academy_documents" (
	"id" serial PRIMARY KEY NOT NULL,
	"inscription_id" integer NOT NULL,
	"type" text NOT NULL,
	"nom_fichier" text NOT NULL,
	"content_type" text NOT NULL,
	"contenu" "bytea" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "academy_inscriptions" (
	"id" serial PRIMARY KEY NOT NULL,
	"compte_id" integer NOT NULL,
	"saison" text NOT NULL,
	"statut" "inscription_statut" DEFAULT 'en_attente_paiement' NOT NULL,
	"nom_joueur" text NOT NULL,
	"date_naissance" date NOT NULL,
	"nationalite" text NOT NULL,
	"sexe" text NOT NULL,
	"commune" text NOT NULL,
	"etablissement" text NOT NULL,
	"ancien_club" text,
	"niveau" text NOT NULL,
	"taille_maillot" text NOT NULL,
	"contact" text NOT NULL,
	"email" text NOT NULL,
	"responsable_nom" text,
	"responsable_lien" text,
	"responsable_telephone" text,
	"autorisation_competition" boolean DEFAULT false NOT NULL,
	"autorisation_medicale" boolean DEFAULT false NOT NULL,
	"droit_image" boolean DEFAULT false NOT NULL,
	"categorie" text NOT NULL,
	"seances" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "comptes" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"nom" text NOT NULL,
	"telephone" text NOT NULL,
	"password_hash" text NOT NULL,
	"session_version" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "comptes_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "paiements" (
	"id" serial PRIMARY KEY NOT NULL,
	"reference" text NOT NULL,
	"objet" "paiement_objet" NOT NULL,
	"statut" "paiement_statut" DEFAULT 'en_attente' NOT NULL,
	"montant" integer NOT NULL,
	"email" text NOT NULL,
	"inscription_id" integer,
	"mois" text,
	"abonne_id" integer,
	"canal" text,
	"details" jsonb,
	"paye_le" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "paiements_reference_unique" UNIQUE("reference")
);
--> statement-breakpoint
ALTER TABLE "academy_documents" ADD CONSTRAINT "academy_documents_inscription_id_academy_inscriptions_id_fk" FOREIGN KEY ("inscription_id") REFERENCES "public"."academy_inscriptions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "academy_inscriptions" ADD CONSTRAINT "academy_inscriptions_compte_id_comptes_id_fk" FOREIGN KEY ("compte_id") REFERENCES "public"."comptes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "paiements" ADD CONSTRAINT "paiements_inscription_id_academy_inscriptions_id_fk" FOREIGN KEY ("inscription_id") REFERENCES "public"."academy_inscriptions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "paiements" ADD CONSTRAINT "paiements_abonne_id_abonnes_id_fk" FOREIGN KEY ("abonne_id") REFERENCES "public"."abonnes"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "academy_inscriptions_compte_idx" ON "academy_inscriptions" USING btree ("compte_id");--> statement-breakpoint
CREATE INDEX "paiements_inscription_idx" ON "paiements" USING btree ("inscription_id");--> statement-breakpoint
CREATE UNIQUE INDEX "paiements_mois_unique" ON "paiements" USING btree ("inscription_id","mois") WHERE "paiements"."statut" = 'reussi' and "paiements"."mois" is not null;