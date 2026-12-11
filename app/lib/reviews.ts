import { emailLayout, escapeHtml } from "./mailer";

/** Le formulaire d'avis envoie un courriel : il faut le SMTP et l'adresse qui reçoit les avis. */
const REVIEW_ENV = ["SMTP_HOST", "SMTP_USER", "SMTP_PASS", "NOTIFY_EMAIL"] as const;

export function isReviewFormReady(): boolean {
  return REVIEW_ENV.every((name) => Boolean(process.env[name]));
}

export const REVIEW_LIMITS = { name: 80, context: 120, email: 200, quoteMin: 10, quoteMax: 2000 } as const;

export interface ReviewSubmission {
  rating: 1 | 2 | 3 | 4 | 5;
  name: string;
  context: string;
  email: string;
  quote: string;
  consent: boolean;
  locale: "fr" | "en";
  sentAt: Date;
}

/** Lit et valide le formulaire. Retourne null si un champ obligatoire manque ou dépasse la limite. */
export function parseReview(form: FormData, locale: "fr" | "en"): ReviewSubmission | null {
  const str = (key: string) => String(form.get(key) ?? "").trim();
  const rating = Number(str("rating"));
  const name = str("name").replace(/\s+/g, " ");
  const context = str("context").replace(/\s+/g, " ");
  const email = str("email");
  const quote = str("quote").replace(/\r\n/g, "\n");

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return null;
  if (!name || name.length > REVIEW_LIMITS.name) return null;
  if (context.length > REVIEW_LIMITS.context) return null;
  if (email && (email.length > REVIEW_LIMITS.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return null;
  if (quote.length < REVIEW_LIMITS.quoteMin || quote.length > REVIEW_LIMITS.quoteMax) return null;

  return {
    rating: rating as ReviewSubmission["rating"],
    name,
    context,
    email,
    quote,
    consent: form.get("consent") === "on",
    locale,
    sentAt: new Date(),
  };
}

/** Courriel à RDS : l'avis reçu, avec le bloc prêt à coller dans app/data/testimonials.ts. */
export function reviewNotifyEmail(r: ReviewSubmission) {
  const stars = "★".repeat(r.rating) + "☆".repeat(5 - r.rating);
  const publishable = r.consent && r.rating >= 4;
  const decision = !r.consent
    ? "Le client n'a PAS autorisé la publication : ne pas l'afficher sur le site."
    : r.rating >= 4
      ? "Publication autorisée par le client. Pour l'afficher sur le site, ajoutez le bloc ci-dessous dans app/data/testimonials.ts."
      : "Publication autorisée, mais la note est sous 4 étoiles : l'avis ne s'affichera pas sur le site.";

  const snippet = [
    "{",
    `  name: ${JSON.stringify(r.name)},`,
    ...(r.context ? [`  context: ${JSON.stringify(r.context)},`] : []),
    `  rating: ${r.rating},`,
    `  quote: ${JSON.stringify(r.quote)},`,
    `  lang: "${r.locale}",`,
    "},",
  ].join("\n");

  const rows: Array<[string, string]> = [
    ["Note", `${stars} (${r.rating}/5)`],
    ["Nom", r.name],
    ["Entreprise / rôle", r.context || "—"],
    ["Courriel", r.email || "—"],
    ["Publication", r.consent ? "Autorisée" : "Refusée"],
    ["Langue", r.locale === "en" ? "Anglais" : "Français"],
    ["Date", r.sentAt.toLocaleString("fr-CA", { timeZone: "America/Toronto" })],
  ];

  const text = [
    "Nouvel avis client reçu sur le site.",
    "",
    ...rows.map(([k, v]) => `${k} : ${v}`),
    "",
    "Avis :",
    r.quote,
    "",
    decision,
    ...(publishable ? ["", snippet] : []),
  ].join("\n");

  const html = emailLayout(
    "Nouvel avis client",
    `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:14px">
       ${rows
         .map(
           ([k, v]) =>
             `<tr><td style="padding:8px 12px 8px 0;border-bottom:1px solid #eee;color:#555;white-space:nowrap;vertical-align:top">${k}</td><td style="padding:8px 0;border-bottom:1px solid #eee">${escapeHtml(v)}</td></tr>`,
         )
         .join("")}
     </table>
     <blockquote style="margin:24px 0;padding:16px 20px;border-left:4px solid #6a1b2e;background:#faf3e6;font-family:Georgia,serif;font-size:17px;line-height:1.5">${escapeHtml(r.quote).replace(/\n/g, "<br>")}</blockquote>
     <p><strong>${escapeHtml(decision)}</strong></p>
     ${publishable ? `<pre style="white-space:pre-wrap;background:#f6f6f6;padding:14px;font-size:12px;line-height:1.5">${escapeHtml(snippet)}</pre>` : ""}`,
  );

  return { subject: `Avis client ${stars} — ${r.name}`, text, html };
}
