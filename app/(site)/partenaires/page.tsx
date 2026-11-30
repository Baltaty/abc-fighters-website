import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getPartenaires } from "@/lib/content/repository";

export const revalidate = false;

export default async function PartenairesPage() {
  const toLogo = (p: Awaited<ReturnType<typeof getPartenaires>>[number]) => ({ id: p.id, name: p.nom, href: p.lien ?? "#", img: p.logoUrl });
  const [equipementiers, partenaires] = await Promise.all([getPartenaires("equipementier"), getPartenaires("partenaire")]);
  const sections = [
    { title: "Équipementier officiel", partners: equipementiers.map(toLogo) },
    { title: "Partenaires", partners: partenaires.map(toLogo) },
  ].filter((s) => s.partners.length > 0);
  return (
    <>
      <Header />

      <main className="page">
        <section className="pbb-block page-title alignstretch has-submenu buttons-submenu center-align">
          <h1 className="shadow-title">
            <strong>Nos partenaires</strong>
          </h1>
          <div className="intro">
            Plusieurs entreprises soutiennent l&apos;ambition de l&apos;Abidjan Basketball Club et participent au développement
            du basketball en Côte d&apos;Ivoire.
          </div>
        </section>

        {sections.map((section) => (
          <section key={section.title} className="pbb-block partners alignstretch">
            <h2 className="center-align">{section.title}</h2>
            <div className="logos-gallery">
              {section.partners.map((p) => (
                <div key={p.id}>
                  <a href={p.href} target="_blank" rel="noopener" title={`Visiter le site web ${p.name}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.img}
                      alt={p.name}
                      width={600}
                      height={300}
                      className="responsive-img"
                      loading="lazy"
                    />
                  </a>
                </div>
              ))}
            </div>
          </section>
        ))}
      </main>

      <Footer showPartners={false} />
    </>
  );
}
