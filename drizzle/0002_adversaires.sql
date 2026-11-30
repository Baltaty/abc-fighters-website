CREATE TABLE "adversaires" (
	"id" serial PRIMARY KEY NOT NULL,
	"nom" text NOT NULL,
	"logo_url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "adversaires_nom_unique" UNIQUE("nom")
);
--> statement-breakpoint
ALTER TABLE "matchs" ADD COLUMN "equipe" "equipe";--> statement-breakpoint
ALTER TABLE "matchs" ADD COLUMN "adversaire_id" integer;--> statement-breakpoint
ALTER TABLE "matchs" ADD COLUMN "abc_domicile" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "matchs" ADD CONSTRAINT "matchs_adversaire_id_adversaires_id_fk" FOREIGN KEY ("adversaire_id") REFERENCES "public"."adversaires"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
-- Reprise des matchs existants : l'adversaire devient une équipe adverse réutilisable.
INSERT INTO "adversaires" ("nom", "logo_url")
SELECT DISTINCT ON (adv) adv, logo FROM (
  SELECT "exterieur" AS adv, "logo_exterieur_url" AS logo, "id" FROM "matchs" WHERE "domicile" ILIKE 'ABC%' AND "exterieur" NOT ILIKE 'ABC%'
  UNION ALL
  SELECT "domicile", "logo_domicile_url", "id" FROM "matchs" WHERE "exterieur" ILIKE 'ABC%' AND "domicile" NOT ILIKE 'ABC%'
) t ORDER BY adv, "id" DESC
ON CONFLICT ("nom") DO NOTHING;
--> statement-breakpoint
UPDATE "matchs" m SET
  "adversaire_id" = a."id",
  "abc_domicile" = (m."domicile" ILIKE 'ABC%'),
  "equipe" = (CASE
    WHEN (CASE WHEN m."domicile" ILIKE 'ABC%' THEN m."domicile" ELSE m."exterieur" END) ILIKE 'ABC Dames%' THEN 'feminine'
    WHEN (CASE WHEN m."domicile" ILIKE 'ABC%' THEN m."domicile" ELSE m."exterieur" END) ILIKE 'ABC Espoir%' THEN 'espoir'
    ELSE 'masculine' END)::"equipe"
FROM "adversaires" a
WHERE (m."domicile" ILIKE 'ABC%' AND m."exterieur" NOT ILIKE 'ABC%' AND a."nom" = m."exterieur")
   OR (m."exterieur" ILIKE 'ABC%' AND m."domicile" NOT ILIKE 'ABC%' AND a."nom" = m."domicile");
