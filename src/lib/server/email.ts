import { Resend } from "resend";
import { SITE_HOST } from "@/config/site";

const FROM = process.env.EMAIL_FROM || "Portfolio <onboarding@resend.dev>";

/** Échappe le HTML (aucune donnée saisie par un visiteur n'est injectée telle quelle). */
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type Mail = { to: string; subject: string; html: string; text: string; replyTo?: string };

/** Envoi via Resend. Sans RESEND_API_KEY : affiché dans la console en développement, échec signalé en production. */
export async function sendEmail(mail: Mail): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV === "production") {
      console.error("[email] RESEND_API_KEY manquante : message non envoyé");
      return false;
    }
    console.info(`[email] → ${mail.to} · ${mail.subject}\n${mail.text}`);
    return true;
  }
  try {
    const { error } = await new Resend(key).emails.send({ from: FROM, to: mail.to, subject: mail.subject, html: mail.html, text: mail.text, replyTo: mail.replyTo });
    if (error) console.error("[email] Resend", error.message);
    return !error;
  } catch (e) {
    console.error("[email] Resend", (e as Error).message);
    return false;
  }
}

const shell = (title: string, body: string) => `<!doctype html><html lang="fr"><body style="margin:0;background:#f5f4ef;font-family:Helvetica,Arial,sans-serif;color:#0d0d0d">
<div style="max-width:600px;margin:0 auto;padding:32px 16px">
<div style="background:#fff;border:2.5px solid #0d0d0d;border-radius:22px;padding:28px;box-shadow:7px 7px 0 #1e45fb">
<h1 style="margin:0 0 20px;font-size:22px;color:#1e45fb">${title}</h1>${body}</div>
<p style="margin:18px 0 0;font-size:12px;color:#46463f;text-align:center">${SITE_HOST}</p></div></body></html>`;

/** Notification reçue pour chaque message du formulaire ; « Répondre » écrit directement au visiteur. */
export const contactMail = (m: { name: string; email: string; title: string; types: string[]; message: string }) => ({
  subject: `[Portfolio] ${m.title} - ${m.name}`,
  text: `Nouveau message\n\nNom : ${m.name}\nE-mail : ${m.email}\nProjet : ${m.title}\nType : ${m.types.join(", ") || "Non précisé"}\n\n${m.message}`,
  html: shell(
    "Nouveau message - Portfolio",
    `<p style="margin:0 0 8px"><strong>Nom :</strong> ${esc(m.name)}</p>
<p style="margin:0 0 8px"><strong>E-mail :</strong> <a href="mailto:${esc(m.email)}" style="color:#1e45fb">${esc(m.email)}</a></p>
<p style="margin:0 0 8px"><strong>Projet :</strong> ${esc(m.title)}</p>
<p style="margin:0 0 20px"><strong>Type :</strong> ${esc(m.types.join(", ") || "Non précisé")}</p>
<hr style="border:none;border-top:1px solid #d8d6ce;margin:0 0 20px"/>
<p style="white-space:pre-line;line-height:1.6;margin:0">${esc(m.message)}</p>`,
  ),
});
