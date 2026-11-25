import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getPageLegale } from "@/lib/content/repository";
import { sanitizeRichText } from "@/lib/html";

export const revalidate = false;

export default async function ConfidentialitePage() {
  const page = await getPageLegale("confidentialite");

  return (
    <>
      <Header />
      <main className="page">
        <section className="pbb-block page-title alignstretch left-align">
          <h1 className="shadow-title"><strong>Politique de confidentialité</strong></h1>
        </section>
        <div className="alignwide" style={{ padding: "0 0 80px", lineHeight: 1.8, fontSize: 16 }}>
          {page?.contenu ? <div className="legal-content" dangerouslySetInnerHTML={{ __html: sanitizeRichText(page.contenu) }} /> : <p style={{ opacity: 0.5 }}>Contenu à venir.</p>}
        </div>
      </main>
      <Footer />
    </>
  );
}
