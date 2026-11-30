import type { Equipe } from "@/lib/db/schema";
import { EFFECTIF_PATH } from "@/lib/revalidate";

export const EQUIPES: { value: Equipe; label: string; titre: string; nomMatch: string; path: string }[] = [
  { value: "masculine", label: "Équipe masculine", titre: "Équipe Première Masculine", nomMatch: "ABC", path: EFFECTIF_PATH.masculine },
  { value: "feminine", label: "Équipe féminine", titre: "Équipe Première Féminine", nomMatch: "ABC Dames", path: EFFECTIF_PATH.feminine },
  { value: "espoir", label: "Espoirs masculins", titre: "Équipe Espoir Masculine", nomMatch: "ABC Espoirs", path: EFFECTIF_PATH.espoir },
];

export function equipeInfo(value: string | undefined) {
  return EQUIPES.find((e) => e.value === value);
}
