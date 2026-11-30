export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml", "image/avif"];

// Vidéo d'accueil : MP4 ou WebM, lus par tous les navigateurs.
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
export const VIDEO_TYPES = ["video/mp4", "video/webm"];

export function isBlobConfigured() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

// En développement sans Vercel Blob, les fichiers sont écrits dans public/uploads.
export function canUseLocalUploads() {
  return !isBlobConfigured() && process.env.NODE_ENV !== "production";
}
