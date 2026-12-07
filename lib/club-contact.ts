// Coordonnées du club affichées sur les pages Academy et Abonnement.
export const CLUB_TELEPHONE = "+225 07 77 27 76 93";
export const CLUB_TELEPHONE_LIEN = "tel:+2250777277693";
export const CLUB_WHATSAPP = "https://wa.me/2250777277693";

export function whatsappMessage(texte: string) {
  return `${CLUB_WHATSAPP}?text=${encodeURIComponent(texte)}`;
}
