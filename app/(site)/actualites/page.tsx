import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ResponsiveImage from "@/components/ResponsiveImage";
import { getActualites } from "@/lib/content/repository";

export const revalidate = false;

const formatDate = (d: Date) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

export default async function ActualitesPage() {
  const articles = await getActualites();
  const featured = articles.slice(0, 2);
  const rest = articles.slice(2);

  return (
    <>
      <Header />
      <main className="page">
        <section className="pbb-block page-title alignstretch left-align">
          <h1 className="shadow-title">Nos <strong>Actualités</strong></h1>
        </section>

        <div className="alignwide" style={{ padding: "0 0 80px" }}>
          {articles.length === 0 ? (
            <p style={{ textAlign: "center", padding: "60px 0", opacity: 0.5 }}>Aucune actualité pour le moment.</p>
          ) : (
            <>
              {/* 2 premières en grand, côte à côte */}
              <div className="actu-grid-featured">
                {featured.map((a, i) => (
                  <a key={a.id} href={`/actualites/${a.slug}`} className="actu-card actu-card--large">
                    {a.imageUrl && (
                      <div className="actu-card__image">
                        <ResponsiveImage src={a.imageUrl} position={a.imagePosition} alt={a.titre} width={655} height={532} sizes="(max-width: 768px) 100vw, 50vw" priority={i === 0} />
                      </div>
                    )}
                    <div className="actu-card__content">
                      {a.categorie && <span className="btn white">{a.categorie}</span>}
                      <h3>{a.titre}</h3>
                      {a.resume && <p>{a.resume}</p>}
                      <div className="date">{formatDate(a.date)}</div>
                    </div>
                  </a>
                ))}
              </div>

              {/* Reste : 3 par ligne en petit */}
              {rest.length > 0 && (
                <div className="actu-grid-rest">
                  {rest.map((a) => (
                    <a key={a.id} href={`/actualites/${a.slug}`} className="actu-card actu-card--small">
                      {a.imageUrl && (
                        <div className="actu-card__image">
                          <ResponsiveImage src={a.imageUrl} position={a.imagePosition} alt={a.titre} width={433} height={258} sizes="(max-width: 768px) 100vw, 33vw" />
                        </div>
                      )}
                      <div className="actu-card__content">
                        {a.categorie && <span className="btn white">{a.categorie}</span>}
                        <h3>{a.titre}</h3>
                        <div className="date">{formatDate(a.date)}</div>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
