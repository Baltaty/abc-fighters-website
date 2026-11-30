import EffectifPage from "@/components/EffectifPage";
import { getSaisons } from "@/lib/content/repository";

export const revalidate = false;

// Saisons passées générées au build, les autres à la première visite (puis mises en cache).
export async function generateStaticParams() {
  return (await getSaisons("feminine")).map((saison) => ({ saison }));
}

export default async function Page({ params }: { params: Promise<{ saison: string }> }) {
  return <EffectifPage equipe="feminine" saison={(await params).saison} />;
}
