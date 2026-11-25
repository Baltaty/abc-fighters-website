import { requireAdmin } from "@/lib/auth/session";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/users";
import { changePasswordAction } from "@/app/admin/actions";
import { AdminForm, SubmitButton } from "@/components/admin/Form";
import { TextField } from "@/components/admin/Fields";

export const metadata = { title: "Mon mot de passe" };

export default async function CompteAdmin() {
  const me = await requireAdmin();
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Mot de <strong>passe</strong></h1>
          <p>Connecté en tant que {me.email}.</p>
        </div>
      </div>
      <section className="panel" style={{ maxWidth: 480 }}>
        <AdminForm action={changePasswordAction} resetOnSuccess>
          <TextField name="current" label="Mot de passe actuel" type="password" autoComplete="current-password" required />
          <TextField name="password" label="Nouveau mot de passe" type="password" autoComplete="new-password" required hint={`${MIN_PASSWORD_LENGTH} caractères minimum.`} />
          <TextField name="confirm" label="Confirmer le nouveau mot de passe" type="password" autoComplete="new-password" required />
          <div className="form-actions"><SubmitButton>Changer le mot de passe</SubmitButton></div>
        </AdminForm>
      </section>
    </>
  );
}
