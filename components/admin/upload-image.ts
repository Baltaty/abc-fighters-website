import { upload } from "@vercel/blob/client";

// Envoie une image : directement vers Vercel Blob en production, dans public/uploads en local.
export async function uploadImage(file: File, blobEnabled: boolean): Promise<string> {
  if (blobEnabled) {
    const blob = await upload(`images/${file.name}`, file, {
      access: "public",
      handleUploadUrl: "/api/admin/upload",
      multipart: file.size > 5 * 1024 * 1024,
    });
    return blob.url;
  }
  const body = new FormData();
  body.append("file", file);
  const res = await fetch("/api/admin/upload-local", { method: "POST", body });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Échec de l'envoi");
  return json.url;
}
