import { notFound } from "next/navigation";
import { PageEspace } from "@/components/espace/PageEspace";
import { getPaiement } from "@/lib/espace/paiements";
import { simulationActive } from "@/lib/paystack";
import { formatFcfa } from "@/lib/academy";
import { simulerPaiementAction } from "../../espace/actions";

// Remplace la page de paiement Paystack tant qu'aucune clé n'est configurée (développement uniquement).
export default async function SimulationPage({ searchParams }: { searchParams: Promise<{ reference?: string }> }) {
  if (!simulationActive()) notFound();
  const { reference = "" } = await searchParams;
  const p = await getPaiement(reference);
  if (!p) notFound();
  return (
    <PageEspace titre="Paiement" accent="test">
      <div className="espace-a-payer">
        <p><strong>Mode test</strong> : aucune clé Paystack n&apos;est configurée, aucun argent n&apos;est débité.</p>
        <p>Montant : <strong>{formatFcfa(p.montant)}</strong> · référence {p.reference}</p>
        <div className="academy-cta">
          <form action={simulerPaiementAction}>
            <input type="hidden" name="reference" value={p.reference} />
            <input type="hidden" name="resultat" value="reussi" />
            <button type="submit" className="btn white arrow">Simuler un paiement réussi</button>
          </form>
          <form action={simulerPaiementAction}>
            <input type="hidden" name="reference" value={p.reference} />
            <input type="hidden" name="resultat" value="echec" />
            <button type="submit" className="btn border">Simuler un échec</button>
          </form>
        </div>
      </div>
    </PageEspace>
  );
}
