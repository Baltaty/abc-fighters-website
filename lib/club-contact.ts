// Coordonnées utilisées par les pages Academy et Membership (paiement Wave, téléphone, WhatsApp).
export const CLUB_TELEPHONE = "+225 07 77 27 76 93";
export const CLUB_TELEPHONE_LIEN = "tel:+2250777277693";
export const CLUB_WHATSAPP = "https://wa.me/2250777277693";

export function whatsappMessage(texte: string) {
  return `${CLUB_WHATSAPP}?text=${encodeURIComponent(texte)}`;
}

// Lien de paiement Wave Business (marchand) du club, s'il en obtient un : il ouvre Wave avec le paiement prêt.
// Tant qu'il est vide, les pages affichent le numéro Wave à copier.
export const WAVE_LIEN_PAIEMENT: string | null = null;

export const ACADEMY_INSCRIPTION_URL = "https://forms.gle/xFxE6UZU53mSwk8GA";
