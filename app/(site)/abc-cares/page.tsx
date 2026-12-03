import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ResponsiveImage from "@/components/ResponsiveImage";
import { getActualites, getReglages } from "@/lib/content/repository";

export const revalidate = false;

export const metadata: Metadata = {
  title: "ABC Cares - Abidjan Basketball Club",
  description: "Les projets et engagements solidaires de l'Abidjan Basketball Club.",
};

const formatDate = (d: Date) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

// Engagement RSE du club : les actualités de la catégorie choisie dans Réglages du site.
export default async function AbcCaresPage() {
  const { abcCaresCategorieId, abcCaresIntro } = await getReglages();
  const articles = abcCaresCategorieId ? await getActualites({ categorieId: abcCaresCategorieId }) : [];

  return (
    <>
      <Header />
      <main className="page">
        <section className="pbb-block page-title alignstretch center-align">
          <h1 className="shadow-title">ABC <strong>Cares</strong></h1>
        </section>

        <div className="alignwide" style={{ padding: "0 0 80px" }}>
          <p className="cares-intro">
            {abcCaresIntro ??
              "Au-delà du terrain, l'Abidjan Basketball Club s'engage auprès des jeunes et des communautés d'Abidjan. Retrouvez ici nos projets et actions solidaires."}
          </p>

          {articles.length === 0 ? (
            <p style={{ textAlign: "center", padding: "40px 0", opacity: 0.5 }}>Nos premières actions seront bientôt publiées ici.</p>
          ) : (
            <div className="actu-grid-rest">
              {articles.map((a) => (
                <a key={a.id} href={`/actualites/${a.slug}`} className="actu-card actu-card--small">
                  {a.imageUrl && (
                    <div className="actu-card__image">
                      <ResponsiveImage src={a.imageUrl} position={a.imagePosition} alt={a.titre} width={433} height={258} sizes="(max-width: 768px) 100vw, 33vw" />
                    </div>
                  )}
                  <div className="actu-card__content">
                    <h3>{a.titre}</h3>
                    {a.resume && <p>{a.resume}</p>}
                    <div className="date">{formatDate(a.date)}</div>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
