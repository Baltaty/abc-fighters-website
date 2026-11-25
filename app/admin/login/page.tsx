import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { loginAction } from "../actions";
import { AdminForm, SubmitButton } from "@/components/admin/Form";
import { TextField } from "@/components/admin/Fields";
import { Icon } from "@/components/admin/Icon";

export const metadata = { title: "Connexion" };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/admin");
  return (
    <main className="login-page">
      <div className="admin-strip" aria-hidden="true" />
      <div className="login-stage">
        <div className="login-card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/abc.svg" alt="Abidjan Basketball Club" className="login-logo" />
          <h1>Espace <strong>admin</strong></h1>
          <p>Connectez-vous pour gérer le contenu du site.</p>
          <AdminForm action={loginAction}>
            <TextField name="email" label="E-mail" type="email" autoComplete="username" required />
            <TextField name="password" label="Mot de passe" type="password" autoComplete="current-password" required />
            <SubmitButton pendingLabel="Connexion…">Se connecter <Icon name="arrow-right" /></SubmitButton>
          </AdminForm>
        </div>
      </div>
    </main>
  );
}
