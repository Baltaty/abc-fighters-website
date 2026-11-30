CREATE TYPE "public"."hero_media_type" AS ENUM('video', 'image');--> statement-breakpoint
CREATE TYPE "public"."partenaire_type" AS ENUM('partenaire', 'equipementier');--> statement-breakpoint
ALTER TYPE "public"."equipe" ADD VALUE 'espoir';--> statement-breakpoint
CREATE TABLE "hall_of_fame" (
	"id" serial PRIMARY KEY NOT NULL,
	"nom" text NOT NULL,
	"periode" text,
	"titre" text,
	"description" text,
	"photo_url" text,
	"ordre" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reglages" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"logo_url" text,
	"hero_media_url" text,
	"hero_media_type" "hero_media_type" DEFAULT 'video' NOT NULL,
	"saison_courante" text DEFAULT '2025-2026' NOT NULL,
	"abc_cares_categorie_id" integer,
	"abc_cares_intro" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reseaux_sociaux" (
	"id" serial PRIMARY KEY NOT NULL,
	"reseau" text NOT NULL,
	"url" text NOT NULL,
	"ordre" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DROP INDEX "joueurs_equipe_ordre_idx";--> statement-breakpoint
ALTER TABLE "matchs" ALTER COLUMN "date" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "joueurs" ADD COLUMN "saison" text NOT NULL DEFAULT '2025-2026';--> statement-breakpoint
ALTER TABLE "joueurs" ALTER COLUMN "saison" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "matchs" ADD COLUMN "journee" integer;--> statement-breakpoint
ALTER TABLE "partenaires" ADD COLUMN "type" "partenaire_type" DEFAULT 'partenaire' NOT NULL;--> statement-breakpoint
ALTER TABLE "reglages" ADD CONSTRAINT "reglages_abc_cares_categorie_id_categories_id_fk" FOREIGN KEY ("abc_cares_categorie_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "joueurs_equipe_saison_ordre_idx" ON "joueurs" USING btree ("equipe","saison","ordre");--> statement-breakpoint
-- Données : Flexx devient équipementier, réseaux sociaux existants, catégorie et réglages ABC Cares.
UPDATE "partenaires" SET "type" = 'equipementier' WHERE lower("nom") LIKE 'flexx%';--> statement-breakpoint
INSERT INTO "reseaux_sociaux" ("reseau", "url", "ordre") VALUES
	('facebook', 'https://www.facebook.com/AbidjanFighters/', 1),
	('instagram', 'https://www.instagram.com/abc_fighters/', 2),
	('linkedin', 'https://www.linkedin.com/company/abcfighters/', 3),
	('tiktok', 'https://www.tiktok.com/@abc_fighters', 4);--> statement-breakpoint
INSERT INTO "categories" ("titre") VALUES ('ABC Cares') ON CONFLICT ("titre") DO NOTHING;--> statement-breakpoint
INSERT INTO "reglages" ("id", "abc_cares_categorie_id") SELECT 1, "id" FROM "categories" WHERE "titre" = 'ABC Cares';
