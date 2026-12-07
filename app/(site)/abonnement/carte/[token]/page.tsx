import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { PageEspace } from "@/components/espace/PageEspace";
import { MessagePaiement } from "@/components/espace/MessagePaiement";
import { abonneParToken } from "@/lib/espace/abonnes";
import { passParId } from "@/lib/abonnements";
import { formatFcfa } from "@/lib/academy";
import { repayerAbonnementAction } from "../../../espace/actions";

export const metadata: Metadata = { title: "Carte de membre - Abidjan Basketball Club", robots: { index: false, follow: false } };

// Page de la carte : ouverte par le membre (lien de l'e-mail) ou par un contrôle (QR code).
export default async function CartePage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ bienvenue?: string; paiement?: string }> }) {
  const { token } = await params;
  const { bienvenue, paiement } = await searchParams;
  const a = await abonneParToken(token);
  if (!a) notFound();
  const pass = passParId(a.pass);

  if (a.statut !== "actif") {
    return (
      <PageEspace titre="Carte de" accent="membre">
        <MessagePaiement etat={paiement} />
        <div className="espace-a-payer">
          <p>Cet abonnement <strong>Membre {pass?.nom}</strong> au nom de {a.prenom} {a.nom} n&apos;est pas encore payé.</p>
          {a.statut === "en_attente_paiement" && pass && (
            <form action={repayerAbonnementAction}>
              <input type="hidden" name="token" value={a.carteToken} />
              <button type="submit" className="btn white arrow">Payer {formatFcfa(pass.prix)}</button>
            </form>
          )}
        </div>
      </PageEspace>
    );
  }

  const image = `/abonnement/carte/${a.carteToken}/image`;
  return (
    <PageEspace titre="Carte de" accent="membre">
      {bienvenue && <p className="site-form__succes">Bienvenue dans le Fight Club, {a.prenom} ! Votre carte vous a aussi été envoyée par e-mail.</p>}
      <p className="carte-valide">Carte valide · Membre {pass?.nom} · saison {a.saison} · n° {a.numero}</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt={`Carte de membre ${pass?.nom} de ${a.prenom} ${a.nom}`} className="carte-image" width={1012} height={638} />
      <div className="academy-cta">
        <a href={image} download={`carte-abc-${a.numero}.png`} className="btn white arrow">Télécharger ma carte</a>
        <Link href="/abonnement" className="btn border">Les pass membres</Link>
      </div>
      {pass?.carteAuxPlayoffs && <p className="academy-note">La carte physique sera disponible à partir des playoffs.</p>}
    </PageEspace>
  );
}
