import { NextResponse } from "next/server";
import { INCORPORATION_OFFER, isIncorporationReady } from "@/app/data/incorporation";
import { getStripe, incorporationPriceId, isAutomaticTaxEnabled, quebecTaxRateIds } from "@/app/lib/stripe";

export const runtime = "nodejs";

const CHECKOUT_TEXT = {
  fr: "Forfait réservé à une seule personne, unique administrateur et unique actionnaire de la société. Après le paiement, le lien vers votre formulaire d'incorporation vous est envoyé par courriel à l'adresse indiquée ci-dessus.",
  en: "This package is for a single person who is the sole director and sole shareholder of the corporation. After payment, the link to your incorporation form is emailed to the address entered above.",
};

/**
 * Crée une session Stripe Checkout pour l'incorporation solo (750 $ + taxes) et redirige le client.
 * Appelée par le formulaire du site (POST, fonctionne même sans JavaScript).
 */
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const locale = form?.get("locale") === "en" ? "en" : "fr";
  const origin = (process.env.SITE_URL || new URL(request.url).origin).replace(/\/$/, "");
  const backToOffer = `${origin}/${locale}#incorporation`;

  if (!isIncorporationReady()) {
    return NextResponse.redirect(backToOffer, 303);
  }

  try {
    const stripe = getStripe();
    const automaticTax = isAutomaticTaxEnabled();
    const taxRates = automaticTax ? undefined : quebecTaxRateIds();
    const description = INCORPORATION_OFFER.productName[locale];
    const metadata = { offer: INCORPORATION_OFFER.id, locale };

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      locale: locale === "en" ? "en" : "fr-CA",
      // Prix « Incorporation solo » du catalogue Stripe : 750 $ CAD, taxes en sus.
      line_items: [
        {
          quantity: 1,
          price: incorporationPriceId(INCORPORATION_OFFER.stripePriceId),
          ...(taxRates ? { tax_rates: taxRates } : {}),
        },
      ],
      ...(automaticTax ? { automatic_tax: { enabled: true } } : {}),
      // Coordonnées nécessaires pour envoyer le formulaire et ouvrir le dossier.
      billing_address_collection: "required",
      phone_number_collection: { enabled: true },
      customer_creation: "always",
      // Pas de facture Stripe (0,4 % de frais) : le client reçoit le reçu de paiement, gratuit (voir le webhook).
      payment_intent_data: { description, metadata },
      metadata,
      custom_text: { submit: { message: CHECKOUT_TEXT[locale] } },
      success_url: `${origin}/${locale}/incorporation/merci?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: backToOffer,
    });

    if (!session.url) throw new Error("Session Stripe sans URL");
    return NextResponse.redirect(session.url, 303);
  } catch (err) {
    console.error("[incorporation] création de la session Stripe impossible", err);
    return NextResponse.redirect(backToOffer, 303);
  }
}
