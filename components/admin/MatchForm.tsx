import Link from "next/link";
import type { Adversaire, Match } from "@/lib/db/schema";
import { EQUIPES } from "@/lib/equipes";
import { saveMatchAction } from "@/app/admin/actions";
import { AdminForm, SubmitButton } from "./Form";
import { TextField, SelectField } from "./Fields";
import { toDateTimeLocal } from "@/lib/admin/parse";

type AdversaireOption = Pick<Adversaire, "id" | "nom">;

export function MatchForm({ match, adversaires }: { match?: Match; adversaires: AdversaireOption[] }) {
  // Ancien match saisi à la main : on présélectionne l'adversaire s'il existe sous ce nom.
  const legacyId = match && !match.adversaireId
    ? adversaires.find((a) => a.nom === (match.domicile.startsWith("ABC") ? match.exterieur : match.domicile))?.id
    : undefined;
  return (
    <AdminForm action={saveMatchAction}>
      {match && <input type="hidden" name="id" value={match.id} />}
      <section className="panel">
        <h2>Rencontre</h2>
        <div className="form-grid">
          <TextField name="competition" label="Compétition" defaultValue={match?.competition} required placeholder="Ligue d'Or 1xBet" />
          <TextField name="date" label="Date et heure" type="datetime-local" defaultValue={match?.date ? toDateTimeLocal(match.date) : ""} hint="Heure d'Abidjan. Vide si pas encore fixée : le site affiche « Date à confirmer »." />
          <TextField name="journee" label="Journée" type="number" defaultValue={match?.journee} placeholder="1, 2, 3…" hint="Facultatif. Range les matchs sans date dans le calendrier." />
          <SelectField
            name="equipe" label="Équipe ABC" required
            defaultValue={match?.equipe ?? "masculine"}
            options={EQUIPES.map((e) => ({ value: e.value, label: `${e.label} (${e.nomMatch})` }))}
          />
          <SelectField
            name="adversaireId" label="Équipe adverse" required
            defaultValue={match?.adversaireId ?? legacyId ?? ""}
            emptyLabel="Choisir une équipe…"
            options={adversaires.map((a) => ({ value: a.id, label: a.nom }))}
            hint={adversaires.length === 0 ? "Aucune équipe enregistrée : ajoutez-en dans « Équipes adverses »." : "Pas dans la liste ? Ajoutez-la dans « Équipes adverses »."}
          />
          <SelectField
            name="terrain" label="ABC joue" required
            defaultValue={match && !match.abcDomicile ? "exterieur" : "domicile"}
            options={[{ value: "domicile", label: "À domicile" }, { value: "exterieur", label: "À l'extérieur" }]}
          />
        </div>
      </section>
      <section className="panel">
        <h2>Infos pratiques</h2>
        <div className="form-grid">
          <TextField name="lieu" label="Lieu" defaultValue={match?.lieu} placeholder="Palais des Sports de Treichville" />
          <TextField name="lienBilletterie" label="Lien billetterie" type="url" defaultValue={match?.lienBilletterie} placeholder="https://…" />
          <TextField name="diffusionLabel" label="Chaîne de diffusion" defaultValue={match?.diffusionLabel} placeholder="NCI" />
          <TextField name="diffusionUrl" label="Lien de la diffusion" type="url" defaultValue={match?.diffusionUrl} placeholder="https://…" />
        </div>
      </section>
      <div className="form-actions">
        <SubmitButton>{match ? "Enregistrer" : "Créer le match"}</SubmitButton>
        <Link href="/admin/matchs" className="btn btn-ghost">Annuler</Link>
      </div>
    </AdminForm>
  );
}
