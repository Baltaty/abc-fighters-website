// Export CSV lisible par Excel (séparateur « ; », BOM UTF-8 pour les accents).
export function csv(entetes: string[], lignes: (string | number | boolean | null | undefined)[][]): string {
  const cellule = (v: string | number | boolean | null | undefined) => {
    let s = v === null || v === undefined ? "" : typeof v === "boolean" ? (v ? "oui" : "non") : String(v);
    // Une cellule commençant par =, +, - ou @ serait interprétée comme une formule par Excel.
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return "﻿" + [entetes, ...lignes].map((l) => l.map(cellule).join(";")).join("\r\n");
}
