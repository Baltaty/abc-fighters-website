import Image from "next/image";
import { canOptimize } from "@/lib/image-src";

// Ouverture de l'accueil : vidéo en boucle ou photo, choisie dans Réglages du site.
export default function HeroSection({ media }: { media: { url: string; type: "video" | "image" } }) {
  return (
    <section className="pbb-block home-header alignfull">
      {media.type === "video" ? (
        <video key={media.url} autoPlay muted loop playsInline>
          <source src={media.url} type={media.url.endsWith(".webm") ? "video/webm" : "video/mp4"} />
        </video>
      ) : canOptimize(media.url) ? (
        <Image src={media.url} alt="" fill sizes="100vw" className="hero-image" loading="eager" fetchPriority="high" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={media.url} alt="" className="hero-image" fetchPriority="high" />
      )}
      <span className="overlay" style={{ opacity: 0.5 }}></span>
      <div className="valign-wrapper alignwide">
        <div>
          <h1>
            WE ARE <br />
            THE FIGHTERS
          </h1>
          <a href="#schedule" className="smooth-scroll hide-on-small-only">
            scroll<span className="line"></span>
            <span className="icon icon-angle-down"></span>
          </a>
        </div>
      </div>
    </section>
  );
}
