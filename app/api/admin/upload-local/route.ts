import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { getCurrentUser } from "@/lib/auth/session";
import { canUseLocalUploads, MAX_IMAGE_BYTES, MAX_VIDEO_BYTES } from "@/lib/storage";
import { slugify } from "@/lib/slug";

// Développement local uniquement : en production les images passent par Vercel Blob.
// Pas de SVG ici : servi depuis l'origine du site, un SVG pourrait exécuter du script.
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif", "image/avif": ".avif",
  "video/mp4": ".mp4", "video/webm": ".webm",
};
export async function POST(request: Request) {
  if (!canUseLocalUploads()) return NextResponse.json({ error: "Indisponible" }, { status: 404 });
  if (!(await getCurrentUser())) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const file = (await request.formData()).get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Fichier manquant" }, { status: 400 });
  const ext = EXTENSIONS[file.type];
  if (!ext) return NextResponse.json({ error: "Format non accepté (JPG, PNG, WebP, GIF, AVIF, MP4, WebM)" }, { status: 400 });
  const isVideo = file.type.startsWith("video/");
  if (file.size > (isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES)) {
    return NextResponse.json({ error: isVideo ? "Vidéo trop lourde (100 Mo max)" : "Image trop lourde (15 Mo max)" }, { status: 400 });
  }

  const name = `${slugify(path.basename(file.name, path.extname(file.name))) || "image"}-${randomBytes(4).toString("hex")}${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return NextResponse.json({ url: `/uploads/${name}` });
}
