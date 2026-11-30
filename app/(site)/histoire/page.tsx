import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ResponsiveImage from "@/components/ResponsiveImage";
import { getLegendes } from "@/lib/content/repository";

export const revalidate = false;

export default async function HistoirePage() {
  const legendes = await getLegendes();
  return (
    <>
      <Header />

      <main className="page">
        <section className="pbb-block page-title alignstretch left-align">
          <h1 className="shadow-title">
            Notre Histoire <strong>Abidjan Basketball Club</strong>
          </h1>
        </section>

        <div className="alignwide" style={{ padding: "0 0 80px" }}>
          <figure className="wp-block-image size-medium" style={{ margin: "40px 0" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/histoire/archive-abc.jpg"
              alt="Archives Abidjan Basketball Club"
              width={990}
              height={550}
              style={{ width: "100%", height: "auto", display: "block" }}
              loading="eager"
            />
          </figure>

          <h2 className="wp-block-heading">La naissance du club</h2>
          <p>
            Fondé en 1997 par Boubakari Touré, l&apos;Abidjan Basketball Club (ABC) est un club de référence du basketball ivoirien,
            titré 19 fois chez les hommes et 10 fois chez les femmes en 25 ans. Sur un plan continental, ABC Hommes a remporté
            la FIBA Africa Champions Cup en 2005 et s&apos;est hissé en quarts de finales de l&apos;édition 2023 de la Basketball
            Africa League (BAL), compétition mise en place par la ligue nord-américaine de basketball (NBA) en collaboration avec
            la FIBA.
          </p>
          <p>
            Avec une importante communauté de fans, le club incarne les valeurs du basketball et est source de fierté pour
            Abidjan, la Côte d&apos;Ivoire et l&apos;Afrique.
          </p>

          <div style={{ height: 60 }} aria-hidden="true" className="wp-block-spacer" />

          <h2 className="wp-block-heading">Palmarès</h2>

          <div className="palmares-grid">
            {[
              { competition: "Championnat de Côte d'Ivoire", categorie: "Hommes", titres: 19 },
              { competition: "Championnat de Côte d'Ivoire", categorie: "Dames", titres: 10 },
              { competition: "Coupe d'Afrique des Clubs", categorie: "Hommes", titres: 1, detail: "2005" },
            ].map((item) => (
              <div key={item.competition + item.categorie} className="palmares-card">
                <div className="palmares-card__number">
                  {item.titres}<span>×</span>
                </div>
                <div className="palmares-card__label">{item.competition}</div>
                <div className="palmares-card__categorie">{item.categorie}{item.detail ? ` — ${item.detail}` : ""}</div>
              </div>
            ))}
          </div>

          {legendes.length > 0 && (
            <>
              <div style={{ height: 80 }} aria-hidden="true" className="wp-block-spacer" />
              <h2 className="wp-block-heading" id="hall-of-fame">Hall of Fame</h2>
              <p>Ils ont écrit l&apos;histoire de l&apos;Abidjan Basketball Club.</p>
              <div className="hall-of-fame">
                {legendes.map((l) => (
                  <article key={l.id} className="legend-card">
                    <div className="legend-card__photo">
                      {l.photoUrl && (
                        <ResponsiveImage src={l.photoUrl} alt={l.nom} width={600} height={750} sizes="(max-width: 768px) 100vw, 33vw" />
                      )}
                    </div>
                    <div className="legend-card__body">
                      {l.periode && <div className="legend-card__periode">{l.periode}</div>}
                      <h3 className="legend-card__name">{l.nom}</h3>
                      {l.titre && <p className="legend-card__titre">{l.titre}</p>}
                      {l.description && <p className="legend-card__description">{l.description}</p>}
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
