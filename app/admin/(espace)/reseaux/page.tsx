import { requireAdmin } from "@/lib/auth/session";
import { getReseaux } from "@/lib/content/repository";
import { saveReseauAction, deleteReseauAction } from "@/app/admin/actions";
import { AdminForm, SubmitButton } from "@/components/admin/Form";
import { TextField, SelectField } from "@/components/admin/Fields";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { MoveButtons } from "@/components/admin/MoveButtons";
import { Icon } from "@/components/admin/Icon";
import { RESEAUX, reseauInfo } from "@/lib/reseaux";

export const metadata = { title: "Réseaux sociaux" };

export default async function ReseauxAdmin() {
  await requireAdmin();
  const reseaux = await getReseaux();
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Réseaux <strong>sociaux</strong></h1>
          <p>Les icônes « Suivez-nous » du pied de page, dans cet ordre.</p>
        </div>
      </div>
      <section className="panel">
        <h2><Icon name="plus" />Ajouter un réseau</h2>
        <AdminForm action={saveReseauAction} className="inline-form" resetOnSuccess>
          <SelectField name="reseau" label="Réseau" defaultValue="youtube" options={RESEAUX.map((r) => ({ value: r.value, label: r.label }))} />
          <TextField name="url" label="Lien" type="url" placeholder="https://www.youtube.com/@…" />
          <SubmitButton>Ajouter</SubmitButton>
        </AdminForm>
      </section>
      <section className="panel">
        <h2><Icon name="heart" />Liens affichés</h2>
        {reseaux.length === 0 ? <p className="field-hint">Aucun réseau : la rubrique « Suivez-nous » est masquée.</p> : (
          <table className="data">
            <tbody>
              {reseaux.map((r, i) => {
                const info = reseauInfo(r.reseau);
                return (
                  <tr key={r.id}>
                    <td style={{ width: 170 }}>
                      <span className="social-name">{info && <Icon name={info.icon} />}{info?.label ?? r.reseau}</span>
                    </td>
                    <td>
                      <AdminForm action={saveReseauAction} className="inline-form">
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="reseau" value={r.reseau} />
                        <TextField name="url" label="Lien" type="url" defaultValue={r.url} />
                        <SubmitButton pendingLabel="…">Modifier</SubmitButton>
                      </AdminForm>
                    </td>
                    <td className="actions">
                      <MoveButtons kind="reseau" id={r.id} first={i === 0} last={i === reseaux.length - 1} />
                      <DeleteButton action={deleteReseauAction} id={r.id} label="Retirer" confirmMessage={`Retirer ${info?.label ?? r.reseau} du site ?`} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
