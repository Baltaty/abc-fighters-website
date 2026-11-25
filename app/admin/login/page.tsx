import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { loginAction } from "../actions";
import { AdminForm, SubmitButton } from "@/components/admin/Form";
import { TextField } from "@/components/admin/Fields";

export const metadata = { title: "Connexion" };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/admin");
  return (
    <main className="login-page">
      <div className="login-card">
        <div className="admin-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/abc.svg" alt="" width={36} height={36} />
          <span>ABC Fighters</span>
        </div>
        <h1>Espace administration</h1>
        <p>Connectez-vous pour gérer le contenu du site.</p>
        <AdminForm action={loginAction}>
          <TextField name="email" label="E-mail" type="email" autoComplete="username" required />
          <TextField name="password" label="Mot de passe" type="password" autoComplete="current-password" required />
          <SubmitButton pendingLabel="Connexion…">Se connecter</SubmitButton>
        </AdminForm>
      </div>
    </main>
  );
}
