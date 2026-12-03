import Link from "next/link";
import type { Adversaire } from "@/lib/db/schema";
import { saveAdversaireAction } from "@/app/admin/actions";
import { AdminForm, SubmitButton } from "./Form";
import { TextField } from "./Fields";
import { ImageField } from "./ImageField";

export function AdversaireForm({ adversaire, blobEnabled }: { adversaire?: Adversaire; blobEnabled: boolean }) {
  return (
    <AdminForm action={saveAdversaireAction}>
      {adversaire && <input type="hidden" name="id" value={adversaire.id} />}
      <div className="panel">
        <div className="form-grid">
          <TextField name="nom" label="Nom de l'équipe" defaultValue={adversaire?.nom} required placeholder="ASA" hint="Tel qu'il s'affiche sur le site, dans le calendrier des matchs." />
          <ImageField name="logoUrl" label="Logo" defaultValue={adversaire?.logoUrl} blobEnabled={blobEnabled} aspect="square" hint="PNG à fond transparent de préférence. Sans logo, un ballon de basket s'affiche à la place." />
        </div>
      </div>
      <div className="form-actions">
        <SubmitButton>{adversaire ? "Enregistrer" : "Ajouter l'équipe"}</SubmitButton>
        <Link href="/admin/adversaires" className="btn btn-ghost">Annuler</Link>
      </div>
    </AdminForm>
  );
}
