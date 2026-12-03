import { Big_Shoulders } from "next/font/google";

// Police du club : Big Shoulders Display Bold, partagée par le site public et l'admin.
// Version variable de Google Fonts (servie par le site, sans appel à Google côté visiteur) :
// les axes « Display » (opsz 72) et « Bold » (wght 700) sont fixés par DISPLAY_SETTINGS.
export const display = Big_Shoulders({
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
  variable: "--font-display",
  display: "swap",
});
