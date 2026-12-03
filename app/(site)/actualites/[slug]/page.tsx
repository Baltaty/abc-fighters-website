import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ResponsiveImage from "@/components/ResponsiveImage";
import { getActualiteBySlug, getActualites } from "@/lib/content/repository";
import { sanitizeRichText } from "@/lib/html";

export const revalidate = false;

const formatDate = (d: Date) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

type Props = { params: Promise<{ slug: string }> };

// Articles existants générés au build ; les nouveaux à leur première visite, puis mis en cache
// jusqu'à leur prochaine modification dans l'admin (revalidatePath).
export async function generateStaticParams() {
  return (await getActualites()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await getActualiteBySlug((await params).slug);
  if (!article) return {};
  return {
    title: `${article.titre} - Abidjan Basketball Club`,
    description: article.resume ?? undefined,
    openGraph: { title: article.titre, description: article.resume ?? undefined, images: article.imageUrl ? [article.imageUrl] : undefined },
  };
}

export default async function ActualiteDetail({ params }: Props) {
  const { slug } = await params;
  const [article, related] = await Promise.all([getActualiteBySlug(slug), getActualites({ excludeSlug: slug, limit: 3 })]);

  if (!article) notFound();

  return (
    <>
      <Header />
      <main className="page">
        <section className="pbb-block page-title alignstretch left-align">
          <h1 className="shadow-title">{article.titre}</h1>
        </section>

        <article className="article-detail alignwide">
          <div className="article-detail__meta">
            {article.categorie && <span className="btn white">{article.categorie}</span>}
            <span className="article-detail__date">{formatDate(article.date)}</span>
          </div>

          {article.imageUrl && (
            <div className="article-detail__image">
              <ResponsiveImage src={article.imageUrl} position={article.imagePosition} alt={article.titre} width={1200} height={630} sizes="(max-width: 1200px) 100vw, 1200px" priority />
            </div>
          )}

          {article.resume && <p className="article-detail__resume">{article.resume}</p>}

          {article.contenu && (
            <div className="article-detail__content" dangerouslySetInnerHTML={{ __html: sanitizeRichText(article.contenu) }} />
          )}
        </article>

        {related.length > 0 && (
          <section className="article-related alignwide">
            <h2>À lire aussi</h2>
            <div className="actu-grid-rest">
              {related.map((a) => (
                <a key={a.id} href={`/actualites/${a.slug}`} className="actu-card actu-card--small">
                  {a.imageUrl && (
                    <div className="actu-card__image">
                      <ResponsiveImage src={a.imageUrl} alt={a.titre} width={433} height={258} sizes="(max-width: 768px) 100vw, 33vw" />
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
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
