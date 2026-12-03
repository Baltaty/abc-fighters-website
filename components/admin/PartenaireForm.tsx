import Link from "next/link";
import type { Partenaire, PartenaireType } from "@/lib/db/schema";
import { savePartenaireAction } from "@/app/admin/actions";
import { AdminForm, SubmitButton } from "./Form";
import { TextField, SelectField } from "./Fields";
import { ImageField } from "./ImageField";

type Props = { partenaire?: Partenaire; type?: PartenaireType; blobEnabled: boolean; autresLogos: string[] };

export function PartenaireForm({ partenaire, type = "partenaire", blobEnabled, autresLogos }: Props) {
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
            <ImageField name="logoUrl" label="Logo" defaultValue={partenaire?.logoUrl} blobEnabled={blobEnabled} required
              logo={{ autres: autresLogos }}
              hint="PNG ou SVG, de préférence sur fond transparent. Le site le met automatiquement en blanc et à la taille des autres logos."
            />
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
