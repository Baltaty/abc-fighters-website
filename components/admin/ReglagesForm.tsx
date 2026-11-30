import type { Categorie, Reglages } from "@/lib/db/schema";
import { saveReglagesAction } from "@/app/admin/actions";
import { AdminForm, SubmitButton } from "./Form";
import { TextField, TextArea, SelectField } from "./Fields";
import { ImageField } from "./ImageField";
import { Icon } from "./Icon";

type Props = { reglages: Pick<Reglages, "logoUrl" | "heroMediaUrl" | "heroMediaType" | "saisonCourante" | "abcCaresCategorieId" | "abcCaresIntro">; categories: Categorie[]; blobEnabled: boolean };

export function ReglagesForm({ reglages, categories, blobEnabled }: Props) {
  return (
    <AdminForm action={saveReglagesAction}>
      <section className="panel">
        <h2><Icon name="pbb-icon" />Identité</h2>
        <div className="form-grid">
          <ImageField
            name="logoUrl" label="Logo du club" defaultValue={reglages.logoUrl} blobEnabled={blobEnabled} aspect="square"
            hint="Fond transparent (SVG ou PNG). Vide : le logo actuel du site."
          />
        </div>
      </section>
      <section className="panel">
        <h2><Icon name="live" />Accueil</h2>
        <ImageField
          name="heroMediaUrl" label="Vidéo ou photo d'ouverture" defaultValue={reglages.heroMediaUrl} blobEnabled={blobEnabled}
          video={{ typeName: "heroMediaType", defaultType: reglages.heroMediaType }}
          hint="Vidéo MP4 ou WebM de 100 Mo maximum (courte, sans son, elle tourne en boucle), ou photo en paysage. Vide : la vidéo actuelle."
        />
      </section>
      <section className="panel">
        <h2><Icon name="jersey" />Effectifs</h2>
        <div className="form-grid">
          <TextField
            name="saisonCourante" label="Saison affichée sur le site" defaultValue={reglages.saisonCourante} required placeholder="2025-2026"
            hint="Les pages Équipes montrent cette saison ; les précédentes restent consultables."
          />
        </div>
      </section>
      <section className="panel">
        <h2><Icon name="heart" />ABC Cares</h2>
        <div className="form-grid">
          <SelectField
            name="abcCaresCategorieId" label="Catégorie des actualités RSE" defaultValue={reglages.abcCaresCategorieId}
            options={categories.map((c) => ({ value: c.id, label: c.titre }))} emptyLabel="— Aucune —"
            hint="Les actualités de cette catégorie s'affichent sur la page ABC Cares."
          />
          <div className="span-2">
            <TextArea name="abcCaresIntro" label="Texte de présentation" defaultValue={reglages.abcCaresIntro} rows={5} hint="Affiché en haut de la page ABC Cares." />
          </div>
        </div>
      </section>
      <div className="form-actions">
        <SubmitButton>Enregistrer et publier</SubmitButton>
      </div>
    </AdminForm>
  );
}
