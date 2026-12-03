import { sanitizeRichText } from "@/lib/html";
import type {
  ActualiteInput, MatchInput, AdversaireInput, JoueurInput, PartenaireInput, ProduitInput, LegendeInput, ReseauInput, ReglagesInput,
} from "@/lib/content/repository";
import { isSaison } from "@/lib/saison";
import { reseauInfo } from "@/lib/reseaux";

export type FieldErrors = Record<string, string>;
export type Parsed<T> = { ok: true; data: T } | { ok: false; errors: FieldErrors };

// Les dates saisies dans l'admin sont à l'heure d'Abidjan (UTC+0, sans heure d'été).
const INT_MAX = 2_147_483_647;

// Identifiant numérique tiré d'une URL (/admin/…/[id]) ; null si invalide → 404.
export function parseId(value: string): number | null {
  if (!/^\d{1,10}$/.test(value)) return null;
  const n = Number(value);
  return n > 0 && n <= INT_MAX ? n : null;
}

export function toDateTimeLocal(d: Date): string {
  return d.toISOString().slice(0, 16);
}

class Reader {
  errors: FieldErrors = {};
  constructor(private fd: FormData) {}

  private raw(key: string) {
    const v = this.fd.get(key);
    return typeof v === "string" ? v.trim() : "";
  }

  required(key: string, message: string) {
    const v = this.raw(key);
    if (!v) this.errors[key] = message;
    return v;
  }

  optional(key: string): string | null {
    return this.raw(key) || null;
  }

  oneOf<T extends string>(key: string, values: readonly T[], fallback: T, message: string): T {
    const v = this.raw(key);
    if (!v) return fallback;
    if (!values.includes(v as T)) this.errors[key] = message;
    return v as T;
  }

  saison(key: string): string {
    const v = this.raw(key);
    if (!isSaison(v)) this.errors[key] = "Saison au format 2025-2026.";
    return v;
  }

  // Point de cadrage « x% y% » ; une valeur illisible retombe sur le centre (null).
  focal(key: string): string | null {
    const m = /^(\d{1,3}(?:\.\d+)?)% (\d{1,3}(?:\.\d+)?)%$/.exec(this.raw(key));
    if (!m) return null;
    const [x, y] = [m[1], m[2]].map((v) => Math.min(100, Math.round(Number(v))));
    return x === 50 && y === 50 ? null : `${x}% ${y}%`;
  }

  checkbox(key: string) {
    return this.fd.get(key) === "on";
  }

  date(key: string, requiredMessage: string): Date {
    if (!this.raw(key)) {
      this.errors[key] = requiredMessage;
      return new Date(NaN);
    }
    return this.optionalDate(key) as Date;
  }

  optionalDate(key: string): Date | null {
    const v = this.raw(key);
    if (!v) return null;
    // Champ datetime-local (« 2026-04-25T17:00 ») sans fuseau : interprété en UTC.
    const hasZone = /([zZ]|[+-]\d\d:\d\d)$/.test(v);
    const d = new Date(hasZone ? v : `${v}Z`);
    if (Number.isNaN(d.getTime())) this.errors[key] = "Date invalide.";
    return d;
  }

  int(key: string, message = "Nombre entier attendu.", opts: { min?: number } = {}): number | null {
    const v = this.raw(key);
    if (!v) return null;
    const n = Number(v);
    if (!/^-?\d+$/.test(v) || Math.abs(n) > INT_MAX || (opts.min !== undefined && n < opts.min)) {
      this.errors[key] = message;
      return null;
    }
    return n;
  }

  // Lien http(s), mailto, ou chemin interne commençant par « / ».
  url(key: string, opts: { required?: string } = {}): string | null {
    const v = this.raw(key);
    if (!v) {
      if (opts.required) this.errors[key] = opts.required;
      return null;
    }
    if (/^\/(?!\/)/.test(v)) return v;
    try {
      const u = new URL(v);
      if (["http:", "https:", "mailto:"].includes(u.protocol)) return v;
    } catch {}
    this.errors[key] = "Entrez un lien valide (https://… ou /chemin).";
    return null;
  }

  result<T>(data: T): Parsed<T> {
    return Object.keys(this.errors).length ? { ok: false, errors: this.errors } : { ok: true, data };
  }
}

export function parseActualite(fd: FormData): Parsed<Omit<ActualiteInput, "id">> {
  const r = new Reader(fd);
  const titre = r.required("titre", "Le titre est obligatoire.");
  const date = r.date("date", "La date est obligatoire.");
  return r.result({
    titre,
    slug: r.optional("slug") ?? undefined,
    date,
    categorieId: r.int("categorieId"),
    imageUrl: r.url("imageUrl"),
    imagePosition: r.focal("imagePosition"),
    resume: r.optional("resume"),
    contenu: sanitizeRichText(r.optional("contenu") ?? ""),
    publie: r.checkbox("publie"),
  });
}

export function parseCategorie(fd: FormData): Parsed<{ titre: string }> {
  const r = new Reader(fd);
  return r.result({ titre: r.required("titre", "Le nom est obligatoire.") });
}

const EQUIPES = ["masculine", "feminine", "espoir"] as const;

export function parseAdversaire(fd: FormData): Parsed<Omit<AdversaireInput, "id">> {
  const r = new Reader(fd);
  return r.result({
    nom: r.required("nom", "Le nom de l'équipe est obligatoire."),
    logoUrl: r.url("logoUrl"),
  });
}

export function parseMatch(fd: FormData): Parsed<Omit<Extract<MatchInput, { adversaireId: number }>, "id">> {
  const r = new Reader(fd);
  const data = {
    competition: r.required("competition", "La compétition est obligatoire."),
    // Facultative : un match du calendrier peut attendre sa date.
    date: r.optionalDate("date"),
    journee: r.int("journee", "Numéro de journée invalide.", { min: 1 }),
    equipe: r.oneOf("equipe", EQUIPES, "masculine", "Équipe inconnue."),
    adversaireId: r.int("adversaireId", "Choisissez l'équipe adverse.", { min: 1 }) ?? 0,
    abcDomicile: r.oneOf("terrain", ["domicile", "exterieur"] as const, "domicile", "Choix invalide.") === "domicile",
    lieu: r.optional("lieu"),
    lienBilletterie: r.url("lienBilletterie"),
    diffusionLabel: r.optional("diffusionLabel"),
    diffusionUrl: r.url("diffusionUrl"),
  };
  if (!data.adversaireId && !r.errors.adversaireId) r.errors.adversaireId = "Choisissez l'équipe adverse.";
  if (data.diffusionLabel && !data.diffusionUrl && !r.errors.diffusionUrl) {
    r.errors.diffusionUrl = "Ajoutez le lien de diffusion, ou videz le nom de la chaîne.";
  }
  if (data.diffusionUrl && !data.diffusionLabel) {
    r.errors.diffusionLabel = "Ajoutez le nom de la chaîne.";
  }
  return r.result(data);
}


export function parseJoueur(fd: FormData): Parsed<Omit<JoueurInput, "id" | "ordre">> {
  const r = new Reader(fd);
  const equipe = r.required("equipe", "Choisissez une équipe.") as JoueurInput["equipe"];
  if (equipe && !EQUIPES.includes(equipe)) r.errors.equipe = "Équipe inconnue.";
  return r.result({
    equipe,
    saison: r.saison("saison"),
    nom: r.required("nom", "Le nom est obligatoire."),
    numero: r.int("numero", "Le numéro doit être un nombre."),
    poste: r.optional("poste"),
    photoUrl: r.url("photoUrl"),
  });
}

export function parsePartenaire(fd: FormData): Parsed<Omit<PartenaireInput, "id" | "ordre">> {
  const r = new Reader(fd);
  return r.result({
    type: r.oneOf("type", ["partenaire", "equipementier"] as const, "partenaire", "Type inconnu."),
    nom: r.required("nom", "Le nom est obligatoire."),
    lien: r.url("lien"),
    logoUrl: r.url("logoUrl", { required: "Le logo est obligatoire." }) ?? "",
  });
}

export function parseProduit(fd: FormData): Parsed<Omit<ProduitInput, "id" | "ordre">> {
  const r = new Reader(fd);
  return r.result({
    titre: r.required("titre", "Le titre est obligatoire."),
    lien: r.url("lien", { required: "Le lien vers la boutique est obligatoire." }) ?? "",
    imageUrl: r.url("imageUrl", { required: "L'image est obligatoire." }) ?? "",
    tags: (r.optional("tags") ?? "").split(",").map((t) => t.trim()).filter(Boolean),
  });
}

export function parseLegende(fd: FormData): Parsed<Omit<LegendeInput, "id" | "ordre">> {
  const r = new Reader(fd);
  return r.result({
    nom: r.required("nom", "Le nom est obligatoire."),
    periode: r.optional("periode"),
    titre: r.optional("titre"),
    description: r.optional("description"),
    photoUrl: r.url("photoUrl"),
  });
}

export function parseReseau(fd: FormData): Parsed<Omit<ReseauInput, "id">> {
  const r = new Reader(fd);
  const reseau = r.required("reseau", "Choisissez un réseau.");
  if (reseau && !reseauInfo(reseau)) r.errors.reseau = "Réseau inconnu.";
  const url = r.url("url", { required: "Le lien est obligatoire." }) ?? "";
  if (url && !/^https?:\/\//.test(url)) r.errors.url = "Le lien doit commencer par https://";
  return r.result({ reseau, url });
}

export function parseReglages(fd: FormData): Parsed<ReglagesInput> {
  const r = new Reader(fd);
  return r.result({
    logoUrl: r.url("logoUrl"),
    heroMediaUrl: r.url("heroMediaUrl"),
    heroMediaType: r.oneOf("heroMediaType", ["video", "image"] as const, "video", "Type de média inconnu."),
    saisonCourante: r.saison("saisonCourante"),
    abcCaresCategorieId: r.int("abcCaresCategorieId"),
    abcCaresIntro: r.optional("abcCaresIntro"),
  });
}
