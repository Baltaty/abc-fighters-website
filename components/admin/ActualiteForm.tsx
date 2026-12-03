import Link from "next/link";
import type { Actualite, Categorie } from "@/lib/db/schema";
import { saveActualiteAction } from "@/app/admin/actions";
import { AdminForm, SubmitButton } from "./Form";
import { TextField, TextArea, SelectField, Checkbox } from "./Fields";
import { ImageField } from "./ImageField";
import { RichTextEditor } from "./RichTextEditor";
import { toDateTimeLocal } from "@/lib/admin/parse";

export function ActualiteForm({ actualite, categories, blobEnabled }: { actualite?: Actualite; categories: Categorie[]; blobEnabled: boolean }) {
  return (
    <AdminForm action={saveActualiteAction}>
      {actualite && <input type="hidden" name="id" value={actualite.id} />}
      <div className="form-layout">
        <div className="admin-form">
          <div className="panel admin-form">
            <TextField name="titre" label="Titre" defaultValue={actualite?.titre} required />
            <TextArea name="resume" label="Résumé" defaultValue={actualite?.resume} rows={3} hint="Affiché sous le titre sur la page Actualités et en tête d'article." />
            <RichTextEditor name="contenu" label="Contenu" defaultValue={actualite?.contenu} blobEnabled={blobEnabled} />
          </div>
        </div>
        <aside className="admin-form">
          <div className="panel admin-form">
            <Checkbox name="publie" label="Publiée sur le site" defaultChecked={actualite?.publie ?? true} hint="Décochez pour garder l'article en brouillon." />
            <TextField name="date" label="Date" type="datetime-local" defaultValue={toDateTimeLocal(actualite?.date ?? new Date())} required hint="Heure d'Abidjan." />
            <SelectField name="categorieId" label="Catégorie" defaultValue={actualite?.categorieId} emptyLabel="Aucune" options={categories.map((c) => ({ value: c.id, label: c.titre }))} />
            <TextField name="slug" label="Adresse de la page" defaultValue={actualite?.slug} hint="Laissez vide pour la générer depuis le titre." placeholder="victoire-contre-asa" />
          </div>
          <div className="panel">
            <ImageField name="imageUrl" label="Image principale" defaultValue={actualite?.imageUrl} blobEnabled={blobEnabled} hint="Format paysage, 1200 × 675 px minimum."
              focal={{
                name: "imagePosition",
                defaultValue: actualite?.imagePosition,
                previews: [
                  { label: "Article", ratio: "1200 / 630" },
                  { label: "Grande carte", ratio: "655 / 532" },
                  { label: "Carte", ratio: "433 / 258" },
                ],
              }}
            />
          </div>
          <div className="form-actions">
            <SubmitButton>{actualite ? "Enregistrer" : "Créer l'actualité"}</SubmitButton>
            <Link href="/admin/actualites" className="btn btn-ghost">Annuler</Link>
          </div>
        </aside>
      </div>
    </AdminForm>
  );
}
