import { requireAdmin } from "@/lib/auth/session";
import { getCategories } from "@/lib/content/repository";
import { saveCategorieAction, deleteCategorieAction } from "@/app/admin/actions";
import { AdminForm, SubmitButton } from "@/components/admin/Form";
import { TextField } from "@/components/admin/Fields";
import { DeleteButton } from "@/components/admin/DeleteButton";

export const metadata = { title: "Catégories" };

export default async function CategoriesAdmin() {
  await requireAdmin();
  const categories = await getCategories();
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Les <strong>catégories</strong></h1>
          <p>L&apos;étiquette affichée sur chaque carte d&apos;actualité.</p>
        </div>
      </div>
      <section className="panel">
        <h2>Ajouter une catégorie</h2>
        <AdminForm action={saveCategorieAction} className="inline-form" resetOnSuccess>
          <TextField name="titre" label="Nom" placeholder="Ex. Match, Partenariat, Club" />
          <SubmitButton>Ajouter</SubmitButton>
        </AdminForm>
      </section>
      <section className="panel">
        <h2>Catégories existantes</h2>
        {categories.length === 0 ? <p className="field-hint">Aucune catégorie.</p> : (
          <table className="data">
            <tbody>
              {categories.map((c) => (
                <tr key={c.id}>
                  <td>
                    <AdminForm action={saveCategorieAction} className="inline-form">
                      <input type="hidden" name="id" value={c.id} />
                      <TextField name="titre" label="Nom" defaultValue={c.titre} />
                      <SubmitButton pendingLabel="…">Renommer</SubmitButton>
                    </AdminForm>
                  </td>
                  <td className="actions">
                    <DeleteButton action={deleteCategorieAction} id={c.id} confirmMessage={`Supprimer la catégorie « ${c.titre} » ? Les actualités concernées n'auront plus de catégorie.`} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
