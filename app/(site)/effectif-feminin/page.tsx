import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ResponsiveImage from "@/components/ResponsiveImage";
import { getJoueurs } from "@/lib/content/repository";

export const revalidate = false;

export default async function EffectifFemininPage() {
  const players = await getJoueurs("feminine");
  return (
    <>
      <Header />

      <main className="page">
        <section className="pbb-block team-staff alignwide">
          <h1 className="center-align shadow-title">
            <strong>Effectif</strong> Équipe Féminine
          </h1>
          <div className="team flex-columns medium-flex">
            {players.map((player, i) => (
              <div key={player.id} className="player player-card view">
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
        </section>
      </main>

      <Footer />
    </>
  );
}
