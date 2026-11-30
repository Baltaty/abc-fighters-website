import Link from "next/link";
import type { Legende } from "@/lib/db/schema";
import { saveLegendeAction } from "@/app/admin/actions";
import { AdminForm, SubmitButton } from "./Form";
import { TextField, TextArea } from "./Fields";
import { ImageField } from "./ImageField";

export function LegendeForm({ legende, blobEnabled }: { legende?: Legende; blobEnabled: boolean }) {
  return (
    <AdminForm action={saveLegendeAction}>
      {legende && <input type="hidden" name="id" value={legende.id} />}
      <div className="panel">
        <div className="form-grid">
          <TextField name="nom" label="Nom complet" defaultValue={legende?.nom} required />
          <TextField name="periode" label="Années au club" defaultValue={legende?.periode} placeholder="1997 – 2010" />
          <div className="span-2">
            <TextField name="titre" label="Rôle ou distinction" defaultValue={legende?.titre} placeholder="Capitaine, 8 fois champion de Côte d'Ivoire" />
          </div>
          <div className="span-2">
            <TextArea name="description" label="Présentation" defaultValue={legende?.description} rows={5} hint="Quelques phrases sur son parcours au club." />
          </div>
          <div className="span-2">
            <ImageField name="photoUrl" label="Photo" defaultValue={legende?.photoUrl} blobEnabled={blobEnabled} aspect="portrait" hint="Format portrait. Une photo d'archive en noir et blanc fonctionne très bien." />
          </div>
        </div>
      </div>
      <div className="form-actions">
        <SubmitButton>{legende ? "Enregistrer" : "Ajouter au Hall of Fame"}</SubmitButton>
        <Link href="/admin/hall-of-fame" className="btn btn-ghost">Annuler</Link>
      </div>
    </AdminForm>
  );
}
