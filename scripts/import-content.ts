/**
 * Import initial du contenu dans la nouvelle base :
 *  - l'export Sanity (sanity-export/data.ndjson + sanity-export/images/) : catégories, actualités, matchs, pages légales ;
 *  - le contenu qui était écrit en dur dans le code : joueurs, partenaires, produits de la boutique.
 *
 * Usage : npx tsx --env-file=.env.local scripts/import-content.ts [--reset]
 *   --reset  vide d'abord les tables de contenu (les comptes admin sont conservés).
 */
import { readFileSync, existsSync, mkdirSync, copyFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { put } from "@vercel/blob";
import { sql } from "drizzle-orm";
import { getDb } from "../lib/db";
import { portableTextToHtml } from "../lib/portable-text";
import { sanitizeRichText } from "../lib/html";
import * as repo from "../lib/content/repository";

const EXPORT_DIR = path.join(process.cwd(), "sanity-export");

type SanityDoc = Record<string, unknown> & { _id: string; _type: string };
type ImageField = { asset?: { _ref?: string } } | undefined;

const JOUEURS = {
  masculine: [
    [27, "Yann Zebihi", "/players/masculine/abc/27.png"],
    [20, "Tidiane Koné", "/players/masculine/abc/20.png"],
    [10, "Siré Dieng", "/players/masculine/abc/10-dieng.png"],
    [14, "Prince Doffou", "/players/masculine/abc/14.png"],
    [0, "Pierre Marie Bationo", "/players/masculine/abc/0.png"],
    [12, "Moussa Koné", "/players/masculine/abc/12.png"],
    [6, "Marc Laurel Yao", "/players/masculine/abc/6.png"],
    [21, "Malick Souaré", "/players/masculine/abc/21.png"],
    [8, "Ismael Diarra", "/players/masculine/abc/8.png"],
    [17, "Hamadou Sylla", "/players/masculine/abc/17.png"],
    [10, "Elias Disu", "/players/masculine/abc/10-elias.png"],
    [18, "Christ Ariel Konan", "/players/masculine/abc/18.png"],
    [2, "Aboubakar Diene", "/players/masculine/abc/2.png"],
  ],
  feminine: [
    [18, "Stéphanie Lago", "/players/feminine/18.png"],
    [9, "Salimata Berthé", "/players/feminine/9.png"],
    [14, "Adjidjata Traoré", "/players/feminine/14.png"],
    [8, "Coumba Diarrasouba", "/players/feminine/8.png"],
    [7, "Fadila Ouelgo", "/players/feminine/7.png"],
    [2, "Fatoumata Samaké", "/players/feminine/2.png"],
    [10, "Ferima Coulibaly", "/players/feminine/10.png"],
    [17, "Masandje Diaby", "/players/feminine/17.png"],
    [15, "Ramatou Dissa", "/players/feminine/15.png"],
    [3, "Reine Esther Yao", "/players/feminine/3.png"],
    [4, "Safietou Kolga", "/players/feminine/4.png"],
  ],
} as const;

const PARTENAIRES = [
  ["Betclic", "https://www.betclic.ci/", "/partners-abc/betclic.png"],
  ["Cosmos", null, "/partners-abc/cosmos.png"],
  ["Yango", "https://yango.com/", "/partners-abc/yango.png"],
  ["Omega Sports", "https://omegasportsholding.com/", "/partners-abc/omegasport.png"],
  ["Flexx", "https://flexxnow.com/", "/partners-abc/flexx.png"],
  ["Lapaire", "https://en-bj.lapaire.africa/", "/partners-abc/lapaire.png"],
] as const;

const PRODUITS = [
  ["Maillot Domicile ABC", "/maillots/maillot-domicile-abc.jpg"],
  ["Maillot Extérieur ABC", "/maillots/maillot-exterieur-abc.jpg"],
  ["Maillot Third ABC", "/maillots/maillot-third-abc.jpg"],
] as const;

function readExport(): SanityDoc[] {
  const file = path.join(EXPORT_DIR, "data.ndjson");
  if (!existsSync(file)) throw new Error(`Export introuvable : ${file}`);
  return readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
}

// Envoie une image de l'export vers Vercel Blob (ou public/uploads en local) et renvoie son URL publique.
function makeImageUploader() {
  const files = existsSync(path.join(EXPORT_DIR, "images")) ? readdirSync(path.join(EXPORT_DIR, "images")) : [];
  const cache = new Map<string, string>();
  const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

  return async (ref: string | undefined, originalName?: string): Promise<string | null> => {
    if (!ref) return null;
    if (cache.has(ref)) return cache.get(ref)!;
    const file = files.find((f) => f.startsWith(`${ref}.`));
    if (!file) {
      console.warn(`  ! image ${ref} absente de l'export, ignorée`);
      return null;
    }
    const src = path.join(EXPORT_DIR, "images", file);
    const ext = path.extname(file);
    const name = `sanity-${(originalName ?? ref).replace(/\.[a-z0-9]+$/i, "").replace(/[^a-zA-Z0-9-]+/g, "-").toLowerCase()}${ext}`;
    let url: string;
    if (useBlob) {
      const blob = await put(`images/${name}`, readFileSync(src), { access: "public", addRandomSuffix: true });
      url = blob.url;
    } else {
      const dir = path.join(process.cwd(), "public", "uploads");
      mkdirSync(dir, { recursive: true });
      copyFileSync(src, path.join(dir, name));
      url = `/uploads/${name}`;
    }
    cache.set(ref, url);
    console.log(`  image ${name} → ${url}`);
    return url;
  };
}

async function main() {
  const reset = process.argv.includes("--reset");
  const db = getDb();

  const [{ n }] = (await db.execute(sql`SELECT (SELECT count(*) FROM actualites) + (SELECT count(*) FROM matchs) + (SELECT count(*) FROM joueurs) + (SELECT count(*) FROM partenaires) + (SELECT count(*) FROM produits) AS n`)).rows as { n: string }[];
  if (Number(n) > 0 && !reset) {
    throw new Error("La base contient déjà du contenu. Relancez avec --reset pour la vider avant l'import.");
  }
  if (reset) {
    await db.execute(sql`TRUNCATE actualites, categories, matchs, pages_legales, joueurs, partenaires, produits RESTART IDENTITY CASCADE`);
    console.log("Tables de contenu vidées.");
  }

  const docs = readExport();
  const assetNames = new Map(docs.filter((d) => d._type === "sanity.imageAsset").map((d) => [d._id, d.originalFilename as string | undefined]));
  const uploadImage = makeImageUploader();
  const imageUrl = (img: ImageField) => uploadImage(img?.asset?._ref, img?.asset?._ref ? assetNames.get(img.asset._ref) : undefined);
  // Les documents publiés uniquement (les brouillons Sanity ont un _id préfixé par « drafts. »).
  const published = (type: string) => docs.filter((d) => d._type === type && !d._id.startsWith("drafts."));

  console.log("Catégories…");
  const categorieIds = new Map<string, number>();
  for (const c of published("categorie")) {
    const row = await repo.saveCategorie({ titre: String(c.titre) });
    categorieIds.set(c._id, row.id);
  }

  console.log("Actualités…");
  for (const a of published("actualite")) {
    // Les images insérées dans le texte doivent être envoyées avant la conversion (synchrone) en HTML.
    const inline = new Map<string, string>();
    for (const block of (a.contenu as { _type: string; asset?: { _ref?: string } }[] | undefined) ?? []) {
      if (block._type === "image" && block.asset?._ref) {
        const url = await uploadImage(block.asset._ref, assetNames.get(block.asset._ref));
        if (url) inline.set(block.asset._ref, url);
      }
    }
    const row = await repo.saveActualite({
      titre: String(a.titre),
      slug: (a.slug as { current?: string } | undefined)?.current,
      date: new Date(String(a.date)),
      categorieId: categorieIds.get((a.categorie as { _ref?: string } | undefined)?._ref ?? "") ?? null,
      imageUrl: await imageUrl(a.image as ImageField),
      resume: (a.resume as string | undefined) ?? null,
      contenu: sanitizeRichText(portableTextToHtml(a.contenu, (ref) => inline.get(ref))),
      publie: true,
    });
    console.log(`  ${row.titre} (/actualites/${row.slug})`);
  }

  console.log("Matchs…");
  for (const m of published("match")) {
    const diffusion = m.lienDiffusion as { label?: string; href?: string } | undefined;
    await repo.saveMatch({
      competition: String(m.competition),
      date: new Date(String(m.date)),
      domicile: String(m.domicile),
      exterieur: String(m.exterieur),
      logoDomicileUrl: await imageUrl(m.logoDomicile as ImageField),
      logoExterieurUrl: await imageUrl(m.logoExterieur as ImageField),
      lieu: (m.lieu as string | undefined) ?? null,
      lienBilletterie: (m.lienBilletterie as string | undefined) ?? null,
      diffusionLabel: diffusion?.label ?? null,
      diffusionUrl: diffusion?.href ?? null,
    });
  }

  console.log("Pages légales…");
  for (const p of published("pageLegale")) {
    const type = p.type as "confidentialite" | "mentions-legales";
    await repo.savePageLegale(type, sanitizeRichText(portableTextToHtml(p.contenu)));
  }

  console.log("Joueurs, partenaires, boutique…");
  for (const equipe of ["masculine", "feminine"] as const) {
    for (const [numero, nom, photoUrl] of JOUEURS[equipe]) {
      await repo.saveJoueur({ equipe, saison: "2025-2026", nom, numero, poste: null, photoUrl });
    }
  }
  for (const [nom, lien, logoUrl] of PARTENAIRES) {
    await repo.savePartenaire({ nom, lien, logoUrl, type: nom === "Flexx" ? "equipementier" : "partenaire" });
  }
  for (const [titre, imageUrl] of PRODUITS) {
    await repo.saveProduit({ titre, imageUrl, lien: "https://flexxnow.com/collections/abc-fighters", tags: ["Tenues officielles"] });
  }

  const counts = await repo.getCounts();
  console.log("Import terminé :", counts);
  await db.$client.end();
}

main().catch(async (e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
