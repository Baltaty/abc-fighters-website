import Link from "next/link";
import type { Partenaire, PartenaireType } from "@/lib/db/schema";
import { savePartenaireAction } from "@/app/admin/actions";
import { AdminForm, SubmitButton } from "./Form";
import { TextField, SelectField } from "./Fields";
import { ImageField } from "./ImageField";

type Props = { partenaire?: Partenaire; type?: PartenaireType; blobEnabled: boolean };

export function PartenaireForm({ partenaire, type = "partenaire", blobEnabled }: Props) {
  return (
    <AdminForm action={savePartenaireAction}>
      {partenaire && <input type="hidden" name="id" value={partenaire.id} />}
      <div className="panel">
        <div className="form-grid">
          <TextField name="nom" label="Nom" defaultValue={partenaire?.nom} required />
          <SelectField
            name="type" label="Type" defaultValue={partenaire?.type ?? type}
            options={[{ value: "partenaire", label: "Partenaire" }, { value: "equipementier", label: "Équipementier" }]}
            hint="L'équipementier a sa propre ligne sur le site."
          />
          <TextField name="lien" label="Site web" type="url" defaultValue={partenaire?.lien} placeholder="https://…" />
          <div className="span-2">
            <ImageField name="logoUrl" label="Logo" defaultValue={partenaire?.logoUrl} blobEnabled={blobEnabled} required hint="Version blanche sur fond transparent (PNG ou SVG), 600 × 300 px." />
          </div>
        </div>
      </div>
      <div className="form-actions">
        <SubmitButton>{partenaire ? "Enregistrer" : "Ajouter"}</SubmitButton>
        <Link href="/admin/partenaires" className="btn btn-ghost">Annuler</Link>
      </div>
    </AdminForm>
  );
}
