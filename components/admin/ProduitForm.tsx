import Link from "next/link";
import type { Produit } from "@/lib/db/schema";
import { saveProduitAction } from "@/app/admin/actions";
import { AdminForm, SubmitButton } from "./Form";
import { TextField } from "./Fields";
import { ImageField } from "./ImageField";

export function ProduitForm({ produit, blobEnabled }: { produit?: Produit; blobEnabled: boolean }) {
  return (
    <AdminForm action={saveProduitAction}>
      {produit && <input type="hidden" name="id" value={produit.id} />}
      <div className="panel">
        <div className="form-grid">
          <TextField name="titre" label="Nom du produit" defaultValue={produit?.titre} required />
          <TextField name="lien" label="Lien vers la boutique" type="url" defaultValue={produit?.lien ?? "https://flexxnow.com/collections/abc-fighters"} required />
          <TextField name="tags" label="Étiquettes" defaultValue={produit?.tags.join(", ")} hint="Séparées par des virgules. Ex. Tenues officielles" />
          <div className="span-2">
            <ImageField name="imageUrl" label="Photo" defaultValue={produit?.imageUrl} blobEnabled={blobEnabled} required aspect="portrait" hint="Format portrait, 600 × 698 px." />
          </div>
        </div>
      </div>
      <div className="form-actions">
        <SubmitButton>{produit ? "Enregistrer" : "Ajouter le produit"}</SubmitButton>
        <Link href="/admin/produits" className="btn btn-ghost">Annuler</Link>
      </div>
    </AdminForm>
  );
}
