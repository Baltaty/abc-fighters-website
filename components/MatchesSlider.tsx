"use client";
import useEmblaCarousel from "embla-carousel-react";
import { useUpcomingMatches } from "./useUpcomingMatches";

type Match = {
  id: number | string;
  competition: string;
  date: string | null;
  journee?: number;
  domicile: string;
  exterieur: string;
  logoDomicileUrl?: string;
  logoExterieurUrl?: string;
  lieu?: string;
  lienBilletterie?: string;
  lienDiffusion?: { label: string; href: string };
};

export default function MatchesSlider({ matches, clubLogo }: { matches: Match[]; clubLogo: string }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false, align: "start" });

  const upcoming = useUpcomingMatches(matches);
  const items: Match[] = upcoming.length > 0 ? upcoming : [{
    id: "placeholder",
    competition: "Championnat de Côte d'Ivoire",
    date: "",
    domicile: "Abidjan Basketball Club",
    exterieur: "Adversaire",
    lieu: "Salle de la Treichville",
    logoDomicileUrl: clubLogo,
  }];

  return (
    <section className="pbb-block matchs-upcoming alignwide" id="schedule">
      <h2>Prochains Matchs</h2>
      <div className="flickity-enabled" style={{ position: "relative" }}>
        <div className="matchs-slider embla" ref={emblaRef}>
          <div className="embla__container">
            {items.map((match) => (
              <div key={match.id} className="embla__slide match-card center-align">
                <div className="competition-date">
                  <strong>{match.competition}{match.journee ? ` · J${match.journee}` : ""}</strong> <br/>
                  {match.date === null
                    ? "Date à confirmer"
                    : match.date && new Date(match.date).toLocaleDateString("fr-FR", { weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
                </div>
                <div className="logos">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={match.logoDomicileUrl || clubLogo} alt={match.domicile} width={200} height={200} className="attachment-logo size-logo" />
                  {" vs "}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={match.logoExterieurUrl || clubLogo} alt={match.exterieur} width={200} height={200} className="attachment-logo size-logo" />
                </div>
                <div className="teams">
                  <div className="home">{match.domicile}</div>
                  <div className="road">{match.exterieur}</div>
                </div>
                {match.lieu && (
                  <div className="stadium">
                    <span className="icon icon-location"></span>{" "}{match.lieu}
                  </div>
                )}
                {match.lienDiffusion && (
                  <div className="channel">
                    <span className="icon icon-tv"></span>{" "}
                    <a href={match.lienDiffusion.href} target="_blank" rel="noopener">{match.lienDiffusion.label}</a>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        <button className="flickity-prev-next-button previous" type="button" onClick={() => emblaApi?.scrollPrev()} aria-label="Précédent" style={{ left: "auto", right: 100 }} />
        <button className="flickity-prev-next-button next" type="button" onClick={() => emblaApi?.scrollNext()} aria-label="Suivant" style={{ left: "auto", right: 0 }} />
      </div>
    </section>
  );
}
