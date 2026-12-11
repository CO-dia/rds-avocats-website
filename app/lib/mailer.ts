import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";

let transporter: Transporter | null = null;

/**
 * Transport SMTP configuré par variables d'environnement (voir .env.example).
 * Port 465 → TLS direct ; 587 → STARTTLS. SMTP_SECURE force l'un ou l'autre.
 */
function getTransporter(): Transporter {
  if (transporter) return transporter;
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) throw new Error("SMTP non configuré (SMTP_HOST, SMTP_USER, SMTP_PASS)");
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465;
  transporter = nodemailer.createTransport({ host, port, secure, auth: { user, pass } });
  return transporter;
}

export function mailFrom(): string {
  return process.env.MAIL_FROM || `RDS Avocats <${process.env.SMTP_USER}>`;
}

/**
 * Destinataires des avis internes (paiement reçu, nouvel avis) : NOTIFY_EMAIL, une ou plusieurs
 * adresses séparées par des virgules. La première est celle de RDS : c'est elle qui reçoit les
 * réponses des clients ; les suivantes ne reçoivent qu'une copie des avis.
 */
export function notifyRecipients(): string[] {
  return (process.env.NOTIFY_EMAIL ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function sendMail(message: {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}): Promise<void> {
  await getTransporter().sendMail({ from: mailFrom(), ...message });
}

/** Échappe les valeurs saisies par le client avant de les insérer dans un courriel HTML. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Gabarit HTML sobre aux couleurs RDS (bordeaux / crème), lisible dans tous les clients courriel. */
export function emailLayout(title: string, bodyHtml: string): string {
  return `<!doctype html>
<html><body style="margin:0;background:#f3dfbb;padding:24px 12px;font-family:Helvetica,Arial,sans-serif;color:#1a1a1a">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff">
    <tr><td style="background:#6a1b2e;padding:22px 32px;color:#f3dfbb;font-family:Georgia,serif;font-size:22px">RDS Avocats</td></tr>
    <tr><td style="padding:32px;font-size:15px;line-height:1.6">
      <h1 style="margin:0 0 16px;font-family:Georgia,serif;font-weight:400;font-size:26px;color:#6a1b2e">${title}</h1>
      ${bodyHtml}
    </td></tr>
    <tr><td style="padding:18px 32px;border-top:1px solid #e2c99e;font-size:12px;color:#555">RDS Avocats · info@rds-avocats.com</td></tr>
  </table>
</body></html>`;
}
