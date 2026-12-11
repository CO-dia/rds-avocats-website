import { NextResponse } from "next/server";
import { notifyRecipients, sendMail } from "@/app/lib/mailer";
import { isReviewFormReady, parseReview, reviewNotifyEmail } from "@/app/lib/reviews";

export const runtime = "nodejs";

/**
 * Reçoit le formulaire « Donner mon avis » (POST, fonctionne sans JavaScript) et l'envoie par
 * courriel aux adresses de NOTIFY_EMAIL. Rien n'est publié automatiquement : RDS choisit les avis à afficher.
 */
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const locale = form?.get("locale") === "en" ? "en" : "fr";
  const origin = (process.env.SITE_URL || new URL(request.url).origin).replace(/\/$/, "");
  const back = (status: string) => NextResponse.redirect(`${origin}/${locale}/avis?${status}#avis`, 303);

  if (!form) return back("erreur=champs");
  // Champ piège invisible : seuls les robots le remplissent. On fait comme si tout allait bien.
  if (String(form.get("website") ?? "") !== "") return back("envoye=1");
  if (!isReviewFormReady()) return back("erreur=envoi");

  const review = parseReview(form, locale);
  if (!review) return back("erreur=champs");

  try {
    const mail = reviewNotifyEmail(review);
    await sendMail({ to: notifyRecipients().join(", "), replyTo: review.email || undefined, ...mail });
  } catch (error) {
    console.error("[avis] envoi impossible", error);
    return back("erreur=envoi");
  }

  return back("envoye=1");
}
