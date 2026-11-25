import Link from "next/link";
import type { Partenaire } from "@/lib/db/schema";
import { savePartenaireAction } from "@/app/admin/actions";
import { AdminForm, SubmitButton } from "./Form";
import { TextField } from "./Fields";
import { ImageField } from "./ImageField";

export function PartenaireForm({ partenaire, blobEnabled }: { partenaire?: Partenaire; blobEnabled: boolean }) {
  return (
    <AdminForm action={savePartenaireAction}>
      {partenaire && <input type="hidden" name="id" value={partenaire.id} />}
      <div className="panel">
        <div className="form-grid">
          <TextField name="nom" label="Nom" defaultValue={partenaire?.nom} required />
          <TextField name="lien" label="Site web" type="url" defaultValue={partenaire?.lien} placeholder="https://…" />
          <div className="span-2">
            <ImageField name="logoUrl" label="Logo" defaultValue={partenaire?.logoUrl} blobEnabled={blobEnabled} required hint="Version blanche sur fond transparent (PNG ou SVG), 600 × 300 px." />
          </div>
        </div>
      </div>
      <div className="form-actions">
        <SubmitButton>{partenaire ? "Enregistrer" : "Ajouter le partenaire"}</SubmitButton>
        <Link href="/admin/partenaires" className="btn btn-ghost">Annuler</Link>
      </div>
    </AdminForm>
  );
}
