import ResponsiveImage from "./ResponsiveImage";

export type NewsCard = {
  id: number;
  titre: string;
  slug: string;
  date: Date;
  categorie?: string | null;
  resume?: string | null;
  imageUrl?: string | null;
  imagePosition?: string | null;
};

export default function NewsSection({ articles }: { articles: NewsCard[] }) {
  return (
    <section className="pbb-block last-news alignwide" style={{ display: "block" }}>
      <div className="title flex-columns medium-flex">
        <h2>Nos actualités</h2>
        <div className="all">
          <a href="/actualites" className="btn white arrow">Tout voir</a>
        </div>
      </div>

      {articles.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px 0", opacity: 0.5 }}>
          Retrouvez nos actualités sur{" "}
          <a href="https://www.instagram.com/abc_fighters/" target="_blank" rel="noopener">Instagram</a> et{" "}
          <a href="https://www.facebook.com/AbidjanFighters/" target="_blank" rel="noopener">Facebook</a>.
        </div>
      ) : (
        <div className="home-news-grid">
          {articles.map((article) => (
            <a key={article.id} href={`/actualites/${article.slug}`} className="actu-card actu-card--small">
              {article.imageUrl && (
                <div className="actu-card__image">
                  <ResponsiveImage src={article.imageUrl} position={article.imagePosition} alt={article.titre} width={990} height={557} sizes="(max-width: 768px) 100vw, 33vw" />
                </div>
              )}
              <div className="actu-card__content">
                {article.categorie && <span className="btn white">{article.categorie}</span>}
                <h3>{article.titre}</h3>
                <div className="date">{new Date(article.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</div>
              </div>
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
