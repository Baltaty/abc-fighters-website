import localFont from "next/font/local";

// Police de titrage du club, partagée par le site public et l'admin.
export const slamDunk = localFont({
  src: [{ path: "./fonts/SlamDunk.otf" }, { path: "./fonts/SlamDunk.ttf" }],
  variable: "--font-slam-dunk",
  display: "swap",
});
