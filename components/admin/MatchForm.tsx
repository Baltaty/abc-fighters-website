import Link from "next/link";
import type { Match } from "@/lib/db/schema";
import { saveMatchAction } from "@/app/admin/actions";
import { AdminForm, SubmitButton } from "./Form";
import { TextField } from "./Fields";
import { ImageField } from "./ImageField";
import { toDateTimeLocal } from "@/lib/admin/parse";

export function MatchForm({ match, blobEnabled }: { match?: Match; blobEnabled: boolean }) {
  return (
    <AdminForm action={saveMatchAction}>
      {match && <input type="hidden" name="id" value={match.id} />}
      <section className="panel">
        <h2>Rencontre</h2>
        <div className="form-grid">
          <TextField name="competition" label="Compétition" defaultValue={match?.competition} required placeholder="Ligue d'Or 1xBet" />
          <TextField name="date" label="Date et heure" type="datetime-local" defaultValue={match?.date ? toDateTimeLocal(match.date) : ""} hint="Heure d'Abidjan. Vide si pas encore fixée : le site affiche « Date à confirmer »." />
          <TextField name="journee" label="Journée" type="number" defaultValue={match?.journee} placeholder="1, 2, 3…" hint="Facultatif. Range les matchs sans date dans le calendrier." />
          <TextField name="domicile" label="Équipe à domicile" defaultValue={match?.domicile} required />
          <TextField name="exterieur" label="Équipe à l'extérieur" defaultValue={match?.exterieur} required />
          <ImageField name="logoDomicileUrl" label="Logo domicile" defaultValue={match?.logoDomicileUrl} blobEnabled={blobEnabled} aspect="square" hint="Logo ABC par défaut si vide." />
          <ImageField name="logoExterieurUrl" label="Logo extérieur" defaultValue={match?.logoExterieurUrl} blobEnabled={blobEnabled} aspect="square" />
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
