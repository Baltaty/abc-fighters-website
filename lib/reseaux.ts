import type { IconName } from "@/components/admin/Icon";

// Réseaux proposés dans l'admin ; l'icône vient de la police du site (pbb-icons).
export const RESEAUX = [
  { value: "facebook", label: "Facebook", icon: "facebook" },
  { value: "instagram", label: "Instagram", icon: "instagram" },
  { value: "youtube", label: "YouTube", icon: "youtube" },
  { value: "tiktok", label: "TikTok", icon: "tiktok" },
  { value: "linkedin", label: "LinkedIn", icon: "linkedin" },
  { value: "x", label: "X (Twitter)", icon: "square-x-twitter" },
  { value: "whatsapp", label: "WhatsApp", icon: "whatsapp" },
] as const satisfies readonly { value: string; label: string; icon: IconName }[];

export type Reseau = (typeof RESEAUX)[number]["value"];

export function reseauInfo(value: string) {
  return RESEAUX.find((r) => r.value === value);
}
