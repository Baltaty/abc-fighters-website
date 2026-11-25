import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import NextGameCounter from "@/components/NextGameCounter";
import MatchesSlider from "@/components/MatchesSlider";
import NewsSection from "@/components/NewsSection";
import ShopSection from "@/components/ShopSection";
import NewsletterForm from "@/components/NewsletterForm";
import Footer from "@/components/Footer";
import HomeClient from "@/components/HomeClient";
import BouncingBasketball from "@/components/BouncingBasketball";
import { getActualites, getMatchs, getProduits } from "@/lib/content/repository";

export const revalidate = false;

export default async function Home() {
  const [matches, articles, produits] = await Promise.all([getMatchs(), getActualites({ limit: 3 }), getProduits()]);

  return (
    <>
      <Header />
      <HomeClient />

      <main className="page">
        <HeroSection />

        <NextGameCounter matches={matches} />

        <div style={{ height: 100 }} aria-hidden="true" className="wp-block-spacer"></div>

        <div className="title-cta alignstretch center-align">
          <BouncingBasketball />
          <div className="title">LES DANGÔRÔS D&apos;ABIDJAN</div>
          <div className="flex-columns small-flex">
            <a href="/histoire" className="btn white arrow">
              Découvrir notre histoire
            </a>
          </div>
        </div>

        <div style={{ height: 100 }} aria-hidden="true" className="wp-block-spacer"></div>

        <MatchesSlider matches={matches} />

        <NewsSection articles={articles} />

        <div style={{ height: 100 }} aria-hidden="true" className="wp-block-spacer"></div>

        <ShopSection items={produits.map((p) => ({ id: p.id, href: p.lien, image: p.imageUrl, tags: p.tags, title: p.titre }))} />

        {/* <NewsletterForm /> */}
      </main>

      <Footer />
    </>
  );
}
