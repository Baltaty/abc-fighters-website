import { requireAdmin } from "@/lib/auth/session";
import { listUsers, MIN_PASSWORD_LENGTH } from "@/lib/auth/users";
import { createUserAction, deleteUserAction } from "@/app/admin/actions";
import { AdminForm, SubmitButton } from "@/components/admin/Form";
import { TextField } from "@/components/admin/Fields";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { formatDate } from "@/lib/admin/format";

export const metadata = { title: "Administrateurs" };

export default async function UtilisateursAdmin() {
  const me = await requireAdmin();
  const users = await listUsers();
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Les <strong>admins</strong></h1>
          <p>Toutes ces personnes peuvent modifier l&apos;ensemble du site.</p>
        </div>
      </div>
      <div className="table-wrap" style={{ marginBottom: 16 }}>
        <table className="data">
          <thead><tr><th>Nom</th><th>E-mail</th><th>Depuis le</th><th></th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td><strong>{u.nom}</strong>{u.id === me.id && <> <span className="badge badge-me">vous</span></>}</td>
                <td>{u.email}</td>
                <td className="num">{formatDate(u.createdAt)}</td>
                <td className="actions">
                  {u.id !== me.id && <DeleteButton action={deleteUserAction} id={u.id} label="Retirer l'accès" confirmMessage={`Retirer l'accès admin de ${u.nom} ?`} />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section className="panel">
        <h2>Ajouter un administrateur</h2>
        <AdminForm action={createUserAction} resetOnSuccess>
          <div className="form-grid">
            <TextField name="nom" label="Nom" required />
            <TextField name="email" label="E-mail" type="email" required autoComplete="off" />
            <TextField name="password" label="Mot de passe provisoire" type="password" required autoComplete="new-password" hint={`${MIN_PASSWORD_LENGTH} caractères minimum. Transmettez-le à la personne, qui pourra le changer.`} />
          </div>
          <div className="form-actions"><SubmitButton>Créer l&apos;accès</SubmitButton></div>
        </AdminForm>
      </section>
    </>
  );
}
