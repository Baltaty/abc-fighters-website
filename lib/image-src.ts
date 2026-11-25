const BLOB_HOST = /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//i;

// next/image ne sait optimiser que les images du site ou du stockage Vercel Blob (cf. next.config.ts).
export function canOptimize(src: string): boolean {
  if (/\.svg(\?|$)/i.test(src)) return false;
  return (src.startsWith("/") && !src.startsWith("//")) || BLOB_HOST.test(src);
}
