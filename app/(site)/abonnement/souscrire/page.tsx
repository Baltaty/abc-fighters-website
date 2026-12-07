import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SouscriptionForm } from "@/components/espace/SouscriptionForm";
import { MessagePaiement } from "@/components/espace/MessagePaiement";

export const metadata: Metadata = { title: "Prendre un abonnement - Abidjan Basketball Club" };

export default async function SouscrirePage({ searchParams }: { searchParams: Promise<{ pass?: string; paiement?: string }> }) {
  const { pass, paiement } = await searchParams;
  return (
    <>
      <Header />
      <main className="page membership">
        <section className="pbb-block page-title alignstretch center-align">
          <h1 className="shadow-title">Prendre un <strong>abonnement</strong></h1>
        </section>
        <div className="alignwide site-form-page">
          <Link href="/abonnement" className="site-retour">← Voir tous les pass</Link>
          <MessagePaiement etat={paiement} />
          <SouscriptionForm passInitial={pass} />
        </div>
      </main>
      <Footer />
    </>
  );
}
