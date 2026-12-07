"use client";

import { useState } from "react";
import { CLUB_TELEPHONE, WAVE_LIEN_PAIEMENT, whatsappMessage } from "@/lib/club-contact";

// Paiement Wave : bouton direct si le club a un lien marchand, sinon le numéro à copier dans l'application Wave.
export default function WavePayment({ objet, montants }: { objet: string; montants?: string }) {
  const [copie, setCopie] = useState(false);

  async function copier() {
    try {
      await navigator.clipboard.writeText(CLUB_TELEPHONE.replace(/\s/g, ""));
      setCopie(true);
      setTimeout(() => setCopie(false), 2000);
    } catch {
      /* presse-papiers indisponible : le numéro reste affiché */
    }
  }

  return (
    <div className="wave-pay">
      <div className="wave-pay__logo" aria-hidden="true">wave</div>
      <div className="wave-pay__body">
        <p className="wave-pay__title">Payer avec Wave</p>
        {montants && <p className="wave-pay__amount">{montants}</p>}
        {WAVE_LIEN_PAIEMENT ? (
          <a href={WAVE_LIEN_PAIEMENT} target="_blank" rel="noopener" className="btn white arrow">Payer avec Wave</a>
        ) : (
          <>
            <p>Envoyez le montant depuis l&apos;application Wave au numéro du club :</p>
            <div className="wave-pay__number">
              <strong>{CLUB_TELEPHONE}</strong>
              <button type="button" className="btn border" onClick={copier}>{copie ? "Numéro copié" : "Copier le numéro"}</button>
            </div>
          </>
        )}
        <p className="wave-pay__note">
          Après le paiement, envoyez la capture du reçu sur{" "}
          <a href={whatsappMessage(`Bonjour, voici mon reçu de paiement Wave pour : ${objet}.`)} target="_blank" rel="noopener">WhatsApp</a>{" "}
          pour que le club confirme. Paiement en espèces également possible sur place.
        </p>
      </div>
    </div>
  );
}
