import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ResponsiveImage from "@/components/ResponsiveImage";
import { getJoueurs, getReglages, getSaisons } from "@/lib/content/repository";
import { equipeInfo } from "@/lib/equipes";
import { isSaison } from "@/lib/saison";
import type { Equipe } from "@/lib/db/schema";

// Effectif d'une équipe pour une saison ; sans saison, celle choisie dans Réglages du site.
export default async function EffectifPage({ equipe, saison: demandee }: { equipe: Equipe; saison?: string }) {
  const info = equipeInfo(equipe)!;
  const [{ saisonCourante }, saisonsEquipe] = await Promise.all([getReglages(), getSaisons(equipe)]);
  const saison = demandee ?? saisonCourante;
  if (demandee && (!isSaison(demandee) || !saisonsEquipe.includes(demandee))) notFound();
  const players = await getJoueurs(equipe, saison);
  // Saisons ayant un effectif, plus la saison en cours.
  const saisons = saisonsEquipe;

  return (
    <>
      <Header />

      <main className="page">
        <section className="pbb-block team-staff alignwide">
          <h1 className="center-align shadow-title">
            <strong>Effectif</strong> {info.titre.replace("Première ", "")}
          </h1>
          {saisons.length > 1 && (
            <nav className="season-nav" aria-label="Saisons">
              {saisons.map((s) => (
                <a key={s} href={s === saisonCourante ? info.path : `${info.path}/${s}`} aria-current={s === saison ? "page" : undefined}>
                  {s}
                </a>
              ))}
            </nav>
          )}
          {players.length === 0 ? (
            <p className="center-align" style={{ padding: "40px 0", opacity: 0.6 }}>L&apos;effectif {saison} sera bientôt annoncé.</p>
          ) : (
            <div className="team flex-columns medium-flex">
              {players.map((player, i) => (
                <div key={player.id} className="player player-card">
                  <div className="portrait">
                    {player.photoUrl && (
                      <ResponsiveImage
                        src={player.photoUrl}
                        alt={player.nom}
                        width={990}
                        height={990}
                        className="player-img"
                        sizes="(max-width: 768px) 50vw, 25vw"
                        priority={i === 0}
                      />
                    )}
                  </div>
                  <div className="number">{player.numero ?? ""}</div>
                  <div className="data">
                    <div className="position">{player.poste ?? "—"}</div>
                    <h2 className="name">{player.nom}</h2>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}
