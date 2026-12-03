import { put } from "@vercel/blob";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { normaliserLogo, type LogoResult } from "./logo";
import { isBlobConfigured, canUseLocalUploads, MAX_IMAGE_BYTES } from "./storage";

const BLOB_HOST = /^[a-z0-9]+\.public\.blob\.vercel-storage\.com$/i;

// Lit un logo tout juste envoyé : seulement depuis notre stockage Blob, ou public/uploads en local.
async function lireSource(url: string): Promise<Buffer> {
  if (url.startsWith("/uploads/") && canUseLocalUploads()) {
    const nom = path.basename(url);
    return readFile(path.join(process.cwd(), "public", "uploads", nom));
  }
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    throw new Error("Adresse d'image invalide.");
  }
  if (u.protocol !== "https:" || !BLOB_HOST.test(u.hostname)) throw new Error("Image hors du stockage du site.");
  const res = await fetch(u, { cache: "no-store" });
  if (!res.ok) throw new Error("Image introuvable.");
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > MAX_IMAGE_BYTES) throw new Error("Image trop lourde.");
  return buf;
}

async function enregistrer(png: Buffer): Promise<string> {
  const nom = `logo-${randomBytes(6).toString("hex")}.png`;
  if (isBlobConfigured()) {
    const blob = await put(`logos/${nom}`, png, { access: "public", contentType: "image/png" });
    return blob.url;
  }
  if (!canUseLocalUploads()) throw new Error("Stockage des images indisponible.");
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, nom), png);
  return `/uploads/${nom}`;
}

export async function preparerLogo(url: string): Promise<Omit<LogoResult, "png"> & { url: string }> {
  const { png, mode, fondRetire } = await normaliserLogo(await lireSource(url));
  return { url: await enregistrer(png), mode, fondRetire };
}
