import HeaderClient from "@/components/HeaderClient";
import { getReglages } from "@/lib/content/repository";
import { DEFAULT_LOGO } from "@/lib/site";

export default async function Header() {
  const { logoUrl } = await getReglages();
  return <HeaderClient logoUrl={logoUrl ?? DEFAULT_LOGO} />;
}
