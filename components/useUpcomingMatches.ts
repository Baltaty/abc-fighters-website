"use client";

import { useSyncExternalStore } from "react";

// Heure courante arrondie à la minute : valeur stable entre deux rendus, rafraîchie chaque minute.
const currentMinute = () => Math.floor(Date.now() / 60_000) * 60_000;

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 60_000);
  return () => clearInterval(id);
}

// L'accueil est mis en cache : on retire côté navigateur les matchs déjà commencés,
// pour que le compte à rebours et le calendrier restent justes entre deux publications.
// Les matchs sans date (« à confirmer ») restent toujours au programme.
export function useUpcomingMatches<T extends { date: string | null }>(matches: T[]): T[] {
  // Côté serveur et pendant l'hydratation : pas de filtrage, pour un rendu identique au HTML en cache.
  const now = useSyncExternalStore(subscribe, currentMinute, () => null);
  if (now === null) return matches;
  return matches.filter((m) => m.date === null || new Date(m.date).getTime() > now);
}
