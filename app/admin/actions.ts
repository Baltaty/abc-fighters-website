"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requireAdmin, createSession, destroySession } from "@/lib/auth/session";
import * as users from "@/lib/auth/users";
import { isLoginBlocked, recordLoginFailure, clearLoginFailures, LIMITS } from "@/lib/auth/throttle";
import * as repo from "@/lib/content/repository";
import { pathsFor, type ContentKind } from "@/lib/revalidate";
import { preparerLogo } from "@/lib/logo-store";
import { enregistrerEspeces } from "@/lib/espace/inscriptions";
import { marquerGoodies } from "@/lib/espace/abonnes";
import { finaliserPaiement } from "@/lib/espace/finaliser";
import { DEVISE } from "@/lib/paystack";
import {
  parseActualite,
  parseCategorie,
  parseMatch,
  parseAdversaire,
  parseJoueur,
  parsePartenaire,
  parseProduit,
  parseLegende,
  parseReseau,
  parseReglages,
  type FieldErrors,
} from "@/lib/admin/parse";
import { isSaison } from "@/lib/saison";
import { sanitizeRichText } from "@/lib/html";
import type { Equipe, PageLegaleType } from "@/lib/db/schema";

export type FormState = { errors?: FieldErrors; message?: string; success?: string } | undefined;

function refreshSite(kind: ContentKind, variant?: string) {
  for (const [path, type] of pathsFor(kind, variant)) revalidatePath(path, type);
}

function idOf(fd: FormData): number | undefined {
  const v = Number(fd.get("id"));
  return Number.isInteger(v) && v > 0 ? v : undefined;
}

// Messages lisibles pour l'admin ; le détail technique reste dans les logs serveur.
function failure(e: unknown): FormState {
  const msg = e instanceof Error ? e.message : String(e);
  if (/unique|duplicate/i.test(msg)) return { message: "Cette valeur existe déjà." };
  if (/déjà utilisé|mot de passe doit/i.test(msg)) return { message: msg };
  console.error("[admin]", e);
  return { message: "L'enregistrement a échoué. Réessayez, et si le problème persiste, prévenez la personne qui gère le site." };
}

async function clientIp() {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "inconnue";
}

// ─── Connexion ───────────────────────────────────────────────────────────────

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email") ?? "");
  const password = String(fd.get("password") ?? "");
  const ip = await clientIp();
  if (await isLoginBlocked(email, ip)) {
    return { message: `Trop de tentatives. Réessayez dans ${LIMITS.windowMinutes} minutes.` };
  }
  const user = await users.authenticate(email, password);
  if (!user) {
    await recordLoginFailure(email, ip);
    return { message: "E-mail ou mot de passe incorrect." };
  }
  await clearLoginFailures(email);
  await createSession(user);
  redirect("/admin");
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}

// ─── Actualités & catégories ─────────────────────────────────────────────────

export async function saveActualiteAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseActualite(fd);
  if (!parsed.ok) return { errors: parsed.errors };
  try {
    await repo.saveActualite({ id: idOf(fd), ...parsed.data });
  } catch (e) {
    return failure(e);
  }
  refreshSite("actualite");
  redirect("/admin/actualites");
}

export async function deleteActualiteAction(fd: FormData) {
  await requireAdmin();
  const id = idOf(fd);
  if (id) await repo.deleteActualite(id);
  refreshSite("actualite");
  redirect("/admin/actualites");
}

export async function saveCategorieAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseCategorie(fd);
  if (!parsed.ok) return { errors: parsed.errors };
  try {
    await repo.saveCategorie({ id: idOf(fd), ...parsed.data });
  } catch (e) {
    return failure(e);
  }
  refreshSite("categorie");
  revalidatePath("/admin/categories");
  return { success: idOf(fd) ? "Catégorie renommée." : "Catégorie ajoutée." };
}

export async function deleteCategorieAction(fd: FormData) {
  await requireAdmin();
  const id = idOf(fd);
  if (id) await repo.deleteCategorie(id);
  refreshSite("categorie");
  revalidatePath("/admin/categories");
}

// ─── Matchs ──────────────────────────────────────────────────────────────────

export async function saveMatchAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseMatch(fd);
  if (!parsed.ok) return { errors: parsed.errors };
  try {
    await repo.saveMatch({ id: idOf(fd), ...parsed.data });
  } catch (e) {
    return failure(e);
  }
  refreshSite("match");
  redirect("/admin/matchs");
}

export async function deleteMatchAction(fd: FormData) {
  await requireAdmin();
  const id = idOf(fd);
  if (id) await repo.deleteMatch(id);
  refreshSite("match");
  redirect("/admin/matchs");
}

// ─── Équipes adverses ────────────────────────────────────────────────────────

export async function saveAdversaireAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseAdversaire(fd);
  if (!parsed.ok) return { errors: parsed.errors };
  try {
    await repo.saveAdversaire({ id: idOf(fd), ...parsed.data });
  } catch (e) {
    if (/unique|duplicate/i.test(e instanceof Error ? e.message : "")) {
      return { errors: { nom: "Une équipe porte déjà ce nom." } };
    }
    return failure(e);
  }
  refreshSite("adversaire");
  revalidatePath("/admin/matchs");
  redirect("/admin/adversaires");
}

export async function deleteAdversaireAction(fd: FormData) {
  await requireAdmin();
  const id = idOf(fd);
  if (id) await repo.deleteAdversaire(id);
  revalidatePath("/admin/matchs");
  redirect("/admin/adversaires");
}

// ─── Pages légales ───────────────────────────────────────────────────────────

const PAGE_TYPES: PageLegaleType[] = ["confidentialite", "mentions-legales"];

export async function savePageLegaleAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const type = String(fd.get("type")) as PageLegaleType;
  if (!PAGE_TYPES.includes(type)) return { message: "Page inconnue." };
  await repo.savePageLegale(type, sanitizeRichText(String(fd.get("contenu") ?? "")));
  refreshSite("pageLegale", type);
  return { success: "Page enregistrée et publiée." };
}

// ─── Joueurs, partenaires, produits ──────────────────────────────────────────

export async function saveJoueurAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseJoueur(fd);
  if (!parsed.ok) return { errors: parsed.errors };
  const id = idOf(fd);
  let previous: Equipe | undefined;
  try {
    if (id) previous = (await repo.getJoueurById(id))?.equipe;
    await repo.saveJoueur({ id, ...parsed.data });
  } catch (e) {
    return failure(e);
  }
  refreshSite("joueur", parsed.data.equipe);
  if (previous && previous !== parsed.data.equipe) refreshSite("joueur", previous);
  redirect(effectifAdminUrl(parsed.data.equipe, parsed.data.saison));
}

function effectifAdminUrl(equipe: string, saison?: string) {
  return `/admin/joueurs?equipe=${equipe}${saison ? `&saison=${saison}` : ""}`;
}

// Reprend dans une saison les joueurs d'une autre saison (même équipe).
export async function copierEffectifAction(fd: FormData) {
  await requireAdmin();
  const equipe = String(fd.get("equipe")) as Equipe;
  const depuis = String(fd.get("depuis"));
  const vers = String(fd.get("vers"));
  if (!["masculine", "feminine", "espoir"].includes(equipe) || !isSaison(depuis) || !isSaison(vers) || depuis === vers) return;
  await repo.copierEffectif(equipe, depuis, vers);
  refreshSite("joueur", equipe);
  redirect(effectifAdminUrl(equipe, vers));
}

export async function deleteJoueurAction(fd: FormData) {
  await requireAdmin();
  const id = idOf(fd);
  const deleted = id ? await repo.deleteJoueur(id) : null;
  refreshSite("joueur", deleted?.equipe);
  redirect(effectifAdminUrl(deleted?.equipe ?? "masculine", deleted?.saison));
}

export async function savePartenaireAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parsePartenaire(fd);
  if (!parsed.ok) return { errors: parsed.errors };
  try {
    await repo.savePartenaire({ id: idOf(fd), ...parsed.data });
  } catch (e) {
    return failure(e);
  }
  refreshSite("partenaire");
  redirect("/admin/partenaires");
}

// Appelée juste après l'envoi d'un logo partenaire : renvoie la version blanche, recadrée, à la taille standard.
export type LogoPrepare = { url: string; mode: "clair" | "sombre"; fondRetire: boolean } | { error: string };
export async function preparerLogoAction(url: string): Promise<LogoPrepare> {
  await requireAdmin();
  try {
    return await preparerLogo(url);
  } catch (e) {
    console.error("Préparation du logo", e);
    return { error: e instanceof Error && !/sharp|vips/i.test(e.message) ? e.message : "Ce fichier n'a pas pu être traité." };
  }
}

export async function deletePartenaireAction(fd: FormData) {
  await requireAdmin();
  const id = idOf(fd);
  if (id) await repo.deletePartenaire(id);
  refreshSite("partenaire");
  redirect("/admin/partenaires");
}

export async function saveProduitAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseProduit(fd);
  if (!parsed.ok) return { errors: parsed.errors };
  try {
    await repo.saveProduit({ id: idOf(fd), ...parsed.data });
  } catch (e) {
    return failure(e);
  }
  refreshSite("produit");
  redirect("/admin/produits");
}

export async function deleteProduitAction(fd: FormData) {
  await requireAdmin();
  const id = idOf(fd);
  if (id) await repo.deleteProduit(id);
  refreshSite("produit");
  redirect("/admin/produits");
}

// Déplace un élément d'un cran vers le haut ou le bas dans sa liste.
export async function moveAction(fd: FormData) {
  await requireAdmin();
  const kind = String(fd.get("kind")) as repo.OrderedKind;
  const id = idOf(fd);
  const dir = fd.get("dir") === "up" ? -1 : 1;
  if (!id || !(kind in MOVABLE)) return;

  let ids: number[];
  let equipe: Equipe | undefined;
  if (kind === "joueur") {
    const joueur = await repo.getJoueurById(id);
    if (!joueur) return;
    equipe = joueur.equipe;
    ids = (await repo.getJoueurs(joueur.equipe, joueur.saison)).map((j) => j.id);
  } else if (kind === "partenaire") {
    // L'ordre est propre à chaque type : on déplace parmi les éléments du même type.
    const type = (await repo.getPartenaireById(id))?.type;
    ids = (await repo.getPartenaires(type)).map((x) => x.id);
  } else {
    ids = (await MOVABLE[kind]()).map((x) => x.id);
  }
  const i = ids.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  await repo.reorder(kind, ids);
  refreshSite(kind, equipe);
  revalidatePath(ADMIN_LIST[kind]);
}

const MOVABLE: Record<repo.OrderedKind, () => Promise<{ id: number }[]>> = {
  joueur: async () => [],
  partenaire: () => repo.getPartenaires(),
  produit: () => repo.getProduits(),
  legende: () => repo.getLegendes(),
  reseau: () => repo.getReseaux(),
};

const ADMIN_LIST: Record<repo.OrderedKind, string> = {
  joueur: "/admin/joueurs",
  partenaire: "/admin/partenaires",
  produit: "/admin/produits",
  legende: "/admin/hall-of-fame",
  reseau: "/admin/reseaux",
};

// ─── Hall of Fame ────────────────────────────────────────────────────────────

export async function saveLegendeAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseLegende(fd);
  if (!parsed.ok) return { errors: parsed.errors };
  try {
    await repo.saveLegende({ id: idOf(fd), ...parsed.data });
  } catch (e) {
    return failure(e);
  }
  refreshSite("legende");
  redirect("/admin/hall-of-fame");
}

export async function deleteLegendeAction(fd: FormData) {
  await requireAdmin();
  const id = idOf(fd);
  if (id) await repo.deleteLegende(id);
  refreshSite("legende");
  redirect("/admin/hall-of-fame");
}

// ─── Réseaux sociaux ─────────────────────────────────────────────────────────

export async function saveReseauAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseReseau(fd);
  if (!parsed.ok) return { errors: parsed.errors };
  const id = idOf(fd);
  try {
    await repo.saveReseau({ id, ...parsed.data });
  } catch (e) {
    return failure(e);
  }
  refreshSite("reseau");
  revalidatePath("/admin/reseaux");
  return { success: id ? "Lien mis à jour." : "Réseau ajouté." };
}

export async function deleteReseauAction(fd: FormData) {
  await requireAdmin();
  const id = idOf(fd);
  if (id) await repo.deleteReseau(id);
  refreshSite("reseau");
  revalidatePath("/admin/reseaux");
}

// ─── Réglages du site ────────────────────────────────────────────────────────

export async function saveReglagesAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseReglages(fd);
  if (!parsed.ok) return { errors: parsed.errors };
  try {
    await repo.saveReglages(parsed.data);
  } catch (e) {
    return failure(e);
  }
  refreshSite("reglages");
  revalidatePath("/admin", "layout");
  return { success: "Réglages enregistrés et publiés." };
}

// ─── Administrateurs ─────────────────────────────────────────────────────────

export async function createUserAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const email = String(fd.get("email") ?? "").trim();
  const nom = String(fd.get("nom") ?? "").trim();
  const password = String(fd.get("password") ?? "");
  const errors: FieldErrors = {};
  if (!nom) errors.nom = "Le nom est obligatoire.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "E-mail invalide.";
  if (Object.keys(errors).length) return { errors };
  try {
    await users.createUser({ email, nom, password });
  } catch (e) {
    return failure(e);
  }
  revalidatePath("/admin/utilisateurs");
  return { success: `${nom} peut maintenant se connecter.` };
}

export async function deleteUserAction(fd: FormData) {
  const me = await requireAdmin();
  const id = idOf(fd);
  if (!id || id === me.id) return;
  await users.deleteUser(id);
  revalidatePath("/admin/utilisateurs");
}

export async function changePasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  const me = await requireAdmin();
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("password") ?? "");
  if (!(await users.authenticate(me.email, current))) return { errors: { current: "Mot de passe actuel incorrect." } };
  if (next !== String(fd.get("confirm") ?? "")) return { errors: { confirm: "Les deux mots de passe ne correspondent pas." } };
  try {
    const sessionVersion = await users.updatePassword(me.id, next);
    // Les autres sessions sont invalidées ; celle-ci est renouvelée pour rester connecté.
    if (sessionVersion !== undefined) await createSession({ id: me.id, sessionVersion });
  } catch (e) {
    return { errors: { password: (e as Error).message } };
  }
  return { success: "Mot de passe modifié. Vos autres sessions ont été déconnectées." };
}

// ─── ABC Academy et abonnés ──────────────────────────────────────────────────

export async function especesAction(fd: FormData) {
  await requireAdmin();
  const id = idOf(fd);
  const quoi = String(fd.get("quoi") ?? "");
  if (!id) redirect("/admin/academy");
  let erreur = "";
  try {
    const p = await enregistrerEspeces(id, quoi);
    await finaliserPaiement(p.reference, { statut: "reussi", montant: p.montant, devise: DEVISE, canal: "especes", payeLe: new Date(), brut: { saisiDansAdmin: true } });
  } catch (e) {
    erreur = e instanceof Error ? e.message : "Enregistrement impossible.";
  }
  redirect(`/admin/academy/${id}${erreur ? `?erreur=${encodeURIComponent(erreur)}` : "?ok=1"}`);
}

export async function goodiesAction(fd: FormData) {
  await requireAdmin();
  const id = idOf(fd);
  if (id) await marquerGoodies(id, fd.get("remis") === "1");
  revalidatePath("/admin/abonnes");
}
