import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
  // Formulaire d'inscription Academy : pièces jointes (photos réduites dans le navigateur, PDF).
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  async redirects() {
    return [{ source: "/membership", destination: "/abonnement", permanent: false }];
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com", pathname: "/**" }],
    qualities: [75],
  },
};

export default nextConfig;
