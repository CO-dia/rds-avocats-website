import { emailLayout, escapeHtml } from "./mailer";

export interface PaidIncorporation {
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  locale: "fr" | "en";
  subtotal: number; // cents
  tax: number; // cents
  total: number; // cents
  currency: string;
  paidAt: Date;
  stripeUrl: string | null;
}

function money(cents: number, currency: string, locale: "fr" | "en"): string {
  return new Intl.NumberFormat(locale === "en" ? "en-CA" : "fr-CA", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(cents / 100);
}

/**
 * Courriel au client : confirmation du paiement. Le lien du formulaire n'y est PAS :
 * Hanitra crée un dossier par client (lien + identifiants personnels) et l'envoie elle-même.
 */
export function clientEmail(p: PaidIncorporation, reviewUrl: string | null = null) {
  const name = p.name || (p.locale === "en" ? "there" : "");
  const total = money(p.total, p.currency, p.locale);

  if (p.locale === "en") {
    const text = [
      `Hello ${name},`,
      "",
      `Thank you — we have received your payment of ${total} (taxes included) for the Solo Incorporation package.`,
      "",
      "Next step: Hanitra Ravalimanantsoa will email you a personal link to your incorporation form. You fill it in yourself, with your corporation's information.",
      "",
      "Reminder: this package is for a single person who is both the sole director and the sole shareholder of the corporation.",
      "",
      "Questions? Simply reply to this email.",
      ...(reviewUrl ? ["", `Once your corporation is set up, we would love your feedback: ${reviewUrl}`] : []),
      "",
      "RDS Avocats",
    ].join("\n");
    const html = emailLayout(
      "Payment confirmed",
      `<p>Hello ${escapeHtml(name)},</p>
       <p>Thank you — we have received your payment of <strong>${total}</strong> (taxes included) for the <strong>Solo Incorporation</strong> package.</p>
       <p><strong>Next step:</strong> Hanitra Ravalimanantsoa will email you a personal link to your incorporation form. You fill it in yourself, with your corporation's information.</p>
       <p style="font-size:13px;color:#555">Reminder: this package is for a single person who is both the sole director and the sole shareholder of the corporation.</p>
       <p>Questions? Simply reply to this email.</p>
       ${reviewUrl ? `<p style="font-size:13px;color:#555">Once your corporation is set up, we would love your feedback: <a href="${escapeHtml(reviewUrl)}" style="color:#6a1b2e">leave a review</a>.</p>` : ""}`,
    );
    return { subject: "Payment confirmed — Solo Incorporation — RDS Avocats", text, html };
  }

  const hello = name ? `Bonjour ${name},` : "Bonjour,";
  const text = [
    hello,
    "",
    `Merci, nous avons bien reçu votre paiement de ${total} (taxes incluses) pour le forfait Incorporation solo.`,
    "",
    "Prochaine étape : Me Hanitra Ravalimanantsoa vous enverra par courriel un lien personnel vers votre formulaire d'incorporation. C'est vous qui le remplissez, avec les informations de votre future société.",
    "",
    "Rappel : ce forfait s'adresse à une seule personne, à la fois unique administrateur et unique actionnaire de la société.",
    "",
    "Des questions? Répondez simplement à ce courriel.",
    ...(reviewUrl ? ["", `Une fois votre société constituée, votre avis nous ferait plaisir : ${reviewUrl}`] : []),
    "",
    "RDS Avocats",
  ].join("\n");
  const html = emailLayout(
    "Paiement confirmé",
    `<p>${escapeHtml(hello)}</p>
     <p>Merci, nous avons bien reçu votre paiement de <strong>${total}</strong> (taxes incluses) pour le forfait <strong>Incorporation solo</strong>.</p>
     <p><strong>Prochaine étape :</strong> Me Hanitra Ravalimanantsoa vous enverra par courriel un lien personnel vers votre formulaire d'incorporation. C'est vous qui le remplissez, avec les informations de votre future société.</p>
     <p style="font-size:13px;color:#555">Rappel : ce forfait s'adresse à une seule personne, à la fois unique administrateur et unique actionnaire de la société.</p>
     <p>Des questions? Répondez simplement à ce courriel.</p>
     ${reviewUrl ? `<p style="font-size:13px;color:#555">Une fois votre société constituée, votre avis nous ferait plaisir : <a href="${escapeHtml(reviewUrl)}" style="color:#6a1b2e">donner mon avis</a>.</p>` : ""}`,
  );
  return { subject: "Paiement confirmé — Incorporation solo — RDS Avocats", text, html };
}

/** Courriel interne à Hanitra : « cette personne a payé » + ses coordonnées. */
export function notifyEmail(p: PaidIncorporation) {
  const rows: Array<[string, string]> = [
    ["Nom", p.name || "—"],
    ["Courriel", p.email],
    ["Téléphone", p.phone || "—"],
    ["Adresse de facturation", p.address || "—"],
    ["Montant", money(p.subtotal, p.currency, "fr")],
    ["Taxes", money(p.tax, p.currency, "fr")],
    ["Total payé", money(p.total, p.currency, "fr")],
    ["Date", p.paidAt.toLocaleString("fr-CA", { timeZone: "America/Toronto" })],
    ["Langue du client", p.locale === "en" ? "Anglais" : "Français"],
  ];
  const text = [
    "Nouvelle incorporation solo payée.",
    "",
    ...rows.map(([k, v]) => `${k} : ${v}`),
    "",
    `À faire : créer son dossier dans l'admin du formulaire d'incorporation, puis lui envoyer son lien personnel à ${p.email}.`,
    p.stripeUrl ? `Paiement dans Stripe : ${p.stripeUrl}` : "",
  ].join("\n");
  const html = emailLayout(
    "Nouvelle incorporation solo payée",
    `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:14px">
       ${rows
         .map(
           ([k, v]) =>
             `<tr><td style="padding:8px 12px 8px 0;border-bottom:1px solid #eee;color:#555;white-space:nowrap;vertical-align:top">${k}</td><td style="padding:8px 0;border-bottom:1px solid #eee">${escapeHtml(v).replace(/\n/g, "<br>")}</td></tr>`,
         )
         .join("")}
     </table>
     <p style="margin-top:20px"><strong>À faire :</strong> créer son dossier dans l'admin du formulaire d'incorporation, puis lui envoyer son lien personnel à <strong>${escapeHtml(p.email)}</strong>. Le client a reçu une confirmation de paiement qui annonce ce courriel.</p>
     ${p.stripeUrl ? `<p><a href="${escapeHtml(p.stripeUrl)}" style="color:#6a1b2e">Voir le paiement dans Stripe</a></p>` : ""}`,
  );
  return { subject: `Incorporation solo payée — ${p.name || p.email}`, text, html };
}
