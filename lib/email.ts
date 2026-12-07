import { Resend } from "resend";

// E-mails aux familles et aux abonnés. Sans configuration (en local), le message est seulement journalisé.
// Pour écrire à n'importe quelle adresse, Resend demande un domaine vérifié (EMAIL_FROM sur ce domaine).
const echapper = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function envoyerEmail(o: { to: string; sujet: string; lignes: string[]; lien?: { texte: string; url: string } }) {
  const html = `
    <div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#111">
      ${o.lignes.map((l) => `<p>${echapper(l)}</p>`).join("")}
      ${o.lien ? `<p><a href="${echapper(o.lien.url)}" style="display:inline-block;background:#d90502;color:#fff;padding:10px 18px;border-radius:20px;text-decoration:none">${echapper(o.lien.texte)}</a></p>` : ""}
      <p style="color:#777;font-size:13px">Abidjan Basketball Club</p>
    </div>`;
  if (!process.env.RESEND_API_KEY) {
    console.info(`[e-mail non envoyé] à ${o.to} : ${o.sujet}${o.lien ? ` → ${o.lien.url}` : ""}`);
    return;
  }
  try {
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: process.env.EMAIL_FROM ?? "ABC <onboarding@resend.dev>",
      to: o.to,
      subject: o.sujet,
      html,
    });
    if (error) console.error("E-mail non envoyé", o.sujet, error);
  } catch (e) {
    console.error("E-mail non envoyé", o.sujet, e);
  }
}
