export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml", "image/avif"];

export function isBlobConfigured() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

// En développement sans Vercel Blob, les images sont écrites dans public/uploads.
export function canUseLocalUploads() {
  return !isBlobConfigured() && process.env.NODE_ENV !== "production";
}
