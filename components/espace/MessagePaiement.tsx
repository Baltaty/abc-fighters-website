// Message affiché au retour de Paystack.
export function MessagePaiement({ etat, erreur }: { etat?: string; erreur?: string }) {
  const texte =
    erreur ??
    (etat === "ok" ? "Paiement confirmé, merci !"
      : etat === "echec" ? "Le paiement n'a pas abouti. Vous pouvez réessayer."
      : etat === "attente" ? "Votre paiement est en cours de confirmation. Rechargez cette page dans quelques instants."
      : etat === "indisponible" ? "Le paiement en ligne est momentanément indisponible. Réessayez plus tard ou contactez le club."
      : null);
  if (!texte) return null;
  const ok = !erreur && etat === "ok";
  return <p className={ok ? "site-form__succes" : "site-form__alerte"} role="status">{texte}</p>;
}
