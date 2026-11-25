CREATE TYPE "public"."equipe" AS ENUM('masculine', 'feminine');--> statement-breakpoint
CREATE TYPE "public"."page_legale_type" AS ENUM('confidentialite', 'mentions-legales');--> statement-breakpoint
CREATE TABLE "actualites" (
	"id" serial PRIMARY KEY NOT NULL,
	"titre" text NOT NULL,
	"slug" text NOT NULL,
	"date" timestamp with time zone NOT NULL,
	"categorie_id" integer,
	"image_url" text,
	"resume" text,
	"contenu" text DEFAULT '' NOT NULL,
	"publie" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "admin_users" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"nom" text NOT NULL,
	"password_hash" text NOT NULL,
	"session_version" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "admin_users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "categories" (
	"id" serial PRIMARY KEY NOT NULL,
	"titre" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "categories_titre_unique" UNIQUE("titre")
);
--> statement-breakpoint
CREATE TABLE "joueurs" (
	"id" serial PRIMARY KEY NOT NULL,
	"equipe" "equipe" NOT NULL,
	"nom" text NOT NULL,
	"numero" integer,
	"poste" text,
	"photo_url" text,
	"ordre" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "login_failures" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"ip" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "matchs" (
	"id" serial PRIMARY KEY NOT NULL,
	"competition" text NOT NULL,
	"date" timestamp with time zone NOT NULL,
	"domicile" text NOT NULL,
	"exterieur" text NOT NULL,
	"logo_domicile_url" text,
	"logo_exterieur_url" text,
	"lieu" text,
	"lien_billetterie" text,
	"diffusion_label" text,
	"diffusion_url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pages_legales" (
	"type" "page_legale_type" PRIMARY KEY NOT NULL,
	"contenu" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "partenaires" (
	"id" serial PRIMARY KEY NOT NULL,
	"nom" text NOT NULL,
	"lien" text,
	"logo_url" text NOT NULL,
	"ordre" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "produits" (
	"id" serial PRIMARY KEY NOT NULL,
	"titre" text NOT NULL,
	"lien" text NOT NULL,
	"image_url" text NOT NULL,
	"tags" text[] DEFAULT '{}' NOT NULL,
	"ordre" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "actualites" ADD CONSTRAINT "actualites_categorie_id_categories_id_fk" FOREIGN KEY ("categorie_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "actualites_slug_idx" ON "actualites" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "actualites_date_idx" ON "actualites" USING btree ("date");--> statement-breakpoint
CREATE INDEX "joueurs_equipe_ordre_idx" ON "joueurs" USING btree ("equipe","ordre");--> statement-breakpoint
CREATE INDEX "login_failures_email_idx" ON "login_failures" USING btree ("email","created_at");--> statement-breakpoint
CREATE INDEX "login_failures_ip_idx" ON "login_failures" USING btree ("ip","created_at");--> statement-breakpoint
CREATE INDEX "matchs_date_idx" ON "matchs" USING btree ("date");