import Header from "@/components/Header";
import Footer from "@/components/Footer";

export function PageEspace({ titre, accent, children }: { titre: string; accent: string; children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="page academy espace">
        <section className="pbb-block page-title alignstretch center-align">
          <h1 className="shadow-title">{titre} <strong>{accent}</strong></h1>
        </section>
        <div className="alignwide site-form-page">{children}</div>
      </main>
      <Footer />
    </>
  );
}
