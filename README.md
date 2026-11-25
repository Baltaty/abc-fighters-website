# Site de l'Abidjan Basketball Club

Site public + backoffice (`/admin`) en Next.js 16. Le contenu est stocké dans **Postgres** (Neon), les images dans **Vercel Blob**.

## Ce que gère l'admin

| Section | Utilisé sur le site |
|---|---|
| Actualités (texte riche, image, brouillon/publiée) + catégories | Accueil, `/actualites`, `/actualites/[slug]` |
| Matchs | Compte à rebours et calendrier de l'accueil |
| Effectifs masculin / féminin (ordre réglable) | `/effectif-masculin`, `/effectif-feminin` |
| Partenaires (ordre réglable) | `/partenaires` et bandeau du pied de page |
| Boutique | Carrousel « Boutique officielle » de l'accueil |
| Mentions légales, confidentialité | `/mentions-legales`, `/confidentialite` |
| Administrateurs, mot de passe | — |

Chaque enregistrement régénère immédiatement les pages concernées (`lib/revalidate.ts`).

## Variables d'environnement

| Variable | Rôle |
|---|---|
| `DATABASE_URL` | Connexion Postgres (fournie par l'intégration Neon) |
| `BLOB_READ_WRITE_TOKEN` | Stockage des images (fourni par Vercel Blob) |
| `SESSION_SECRET` | Signature des sessions admin, 32 caractères minimum (`openssl rand -base64 48`) |
| `RESEND_API_KEY` | Envoi du formulaire de contact |

Sans `BLOB_READ_WRITE_TOKEN`, en développement uniquement, les images sont écrites dans `public/uploads/`.

## Mise en production (une seule fois)

```bash
vercel install neon --name abc-fighters-db         # base Postgres, ajoute DATABASE_URL au projet
vercel blob create-store abc-fighters-images --access public   # puis connecter le store au projet
vercel env add SESSION_SECRET production          # valeur : openssl rand -base64 48
vercel env pull .env.production.local --yes

# Créer les tables, importer le contenu Sanity + l'existant, créer le premier admin
npx tsx --env-file=.env.production.local scripts/migrate.ts
npx tsx --env-file=.env.production.local scripts/import-content.ts
npx tsx --env-file=.env.production.local scripts/create-admin.ts vous@exemple.com "Votre Nom"
```

L'import lit `sanity-export/` (non versionné) : `data.ndjson` + `images/`.

## Développement

```bash
npm run dev            # http://localhost:3000 — admin sur /admin
npm test               # tests unitaires + intégration (base Postgres *_test requise)
npm run typecheck
npm run db:generate    # après modification de lib/db/schema.ts
npm run db:migrate
npm run admin:create -- email@exemple.com "Nom"
```

Les tests d'intégration utilisent `TEST_DATABASE_URL` (par défaut `postgres://postgres@localhost:54329/abc_test`) ; le nom de la base doit finir par `_test`.

## Organisation

- `app/(site)/` — site public ; `app/admin/` — backoffice (layout, styles et actions serveur séparés)
- `lib/db/` — schéma Drizzle et connexion ; `drizzle/` — migrations SQL
- `lib/content/repository.ts` — toutes les lectures/écritures de contenu
- `lib/auth/` — mots de passe (scrypt), jetons de session signés, comptes admin
- `components/admin/` — formulaires, éditeur de texte (Tiptap), envoi d'images
