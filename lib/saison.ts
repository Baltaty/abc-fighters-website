// Saison sportive au format « 2025-2026 ».
const RE = /^(\d{4})-(\d{4})$/;

export function isSaison(value: string): boolean {
  const m = RE.exec(value);
  return Boolean(m && Number(m[2]) === Number(m[1]) + 1);
}

function decaler(saison: string, n: number) {
  const debut = Number(saison.slice(0, 4)) + n;
  return `${debut}-${debut + 1}`;
}

export const saisonSuivante = (s: string) => decaler(s, 1);
export const saisonPrecedente = (s: string) => decaler(s, -1);

export function trierSaisons(saisons: string[]): string[] {
  return [...new Set(saisons)].sort((a, b) => b.localeCompare(a));
}
