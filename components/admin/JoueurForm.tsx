import Link from "next/link";
import type { Joueur, Equipe } from "@/lib/db/schema";
import { saveJoueurAction } from "@/app/admin/actions";
import { AdminForm, SubmitButton } from "./Form";
import { TextField, SelectField } from "./Fields";
import { ImageField } from "./ImageField";
import { EQUIPES } from "@/lib/equipes";

type Props = { joueur?: Joueur; equipe: Equipe; saison: string; blobEnabled: boolean };

export function JoueurForm({ joueur, equipe, saison, blobEnabled }: Props) {
  return (
    <AdminForm action={saveJoueurAction}>
      {joueur && <input type="hidden" name="id" value={joueur.id} />}
      <div className="panel">
        <div className="form-grid">
          <TextField name="nom" label="Nom complet" defaultValue={joueur?.nom} required />
          <SelectField name="equipe" label="Équipe" defaultValue={joueur?.equipe ?? equipe} options={EQUIPES.map((e) => ({ value: e.value, label: e.label }))} required />
          <TextField name="saison" label="Saison" defaultValue={joueur?.saison ?? saison} placeholder="2025-2026" required hint="Format 2025-2026." />
          <TextField name="numero" label="Numéro" type="number" defaultValue={joueur?.numero} />
          <TextField name="poste" label="Poste" defaultValue={joueur?.poste} placeholder="Meneur, ailier, pivot…" hint="Vide : un tiret s'affiche." />
          <div className="span-2">
            <ImageField name="photoUrl" label="Photo" defaultValue={joueur?.photoUrl} blobEnabled={blobEnabled} aspect="portrait" hint="Détourée sur fond transparent (PNG), format carré." />
          </div>
        </div>
      </div>
      <div className="form-actions">
        <SubmitButton>{joueur ? "Enregistrer" : "Ajouter le joueur"}</SubmitButton>
        <Link href={`/admin/joueurs?equipe=${joueur?.equipe ?? equipe}&saison=${joueur?.saison ?? saison}`} className="btn btn-ghost">Annuler</Link>
      </div>
    </AdminForm>
  );
}
