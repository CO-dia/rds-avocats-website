import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { INCORPORATION_OFFER } from "@/app/data/incorporation";
import { clientEmail, notifyEmail, type PaidIncorporation } from "@/app/lib/incorporation-emails";
import { sendMail } from "@/app/lib/mailer";
import { getStripe } from "@/app/lib/stripe";

export const runtime = "nodejs";

/**
 * Webhook Stripe. À déclarer dans Stripe (Développeurs → Webhooks) avec l'URL
 * https://<domaine>/api/stripe/webhook et les événements :
 *   - checkout.session.completed
 *   - checkout.session.async_payment_succeeded
 *
 * Si un courriel échoue, on répond 500 : Stripe renvoie l'événement plus tard.
 * Les courriels déjà partis sont notés dans les métadonnées du paiement, pour ne pas les renvoyer.
 */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!secret || !signature) return NextResponse.json({ error: "missing signature" }, { status: 400 });

  const stripe = getStripe();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await request.text(), signature, secret);
  } catch (err) {
    console.error("[webhook] signature invalide", err);
    return NextResponse.json({ error: "invalid signature" }, { status: 400 });
  }

  if (event.type !== "checkout.session.completed" && event.type !== "checkout.session.async_payment_succeeded") {
    return NextResponse.json({ received: true });
  }

  const session = event.data.object as Stripe.Checkout.Session;
  if (session.metadata?.offer !== INCORPORATION_OFFER.id || session.payment_status !== "paid") {
    // Autre produit, ou paiement différé pas encore confirmé (on attendra async_payment_succeeded).
    return NextResponse.json({ received: true });
  }

  try {
    await handlePaidIncorporation(stripe, session);
  } catch (err) {
    console.error("[webhook] traitement de l'incorporation payée impossible", err);
    return NextResponse.json({ error: "processing failed" }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}

async function handlePaidIncorporation(stripe: Stripe, session: Stripe.Checkout.Session) {
  const formUrl = process.env.INCORPORATION_FORM_URL;
  const notifyTo = process.env.NOTIFY_EMAIL;
  if (!formUrl || !notifyTo) throw new Error("INCORPORATION_FORM_URL ou NOTIFY_EMAIL manquante");

  const paymentIntentId =
    typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id ?? null;
  const intent = paymentIntentId ? await stripe.paymentIntents.retrieve(paymentIntentId) : null;
  const sent = intent?.metadata ?? {};

  const details = session.customer_details;
  const email = details?.email;
  if (!email) throw new Error(`Session ${session.id} sans courriel client`);

  const a = details?.address;
  const address = a
    ? [a.line1, a.line2, [a.city, a.state, a.postal_code].filter(Boolean).join(" "), a.country].filter(Boolean).join("\n")
    : null;

  const paid: PaidIncorporation = {
    name: details?.name ?? "",
    email,
    phone: details?.phone ?? null,
    address,
    locale: session.metadata?.locale === "en" ? "en" : "fr",
    subtotal: session.amount_subtotal ?? INCORPORATION_OFFER.amountCents,
    tax: session.total_details?.amount_tax ?? 0,
    total: session.amount_total ?? 0,
    currency: session.currency ?? INCORPORATION_OFFER.currency,
    paidAt: new Date(session.created * 1000),
    stripeUrl: paymentIntentId
      ? `https://dashboard.stripe.com/${session.livemode ? "" : "test/"}payments/${paymentIntentId}`
      : null,
  };

  const markSent = async (key: string) => {
    if (paymentIntentId) await stripe.paymentIntents.update(paymentIntentId, { metadata: { [key]: "true" } });
  };

  // Reçu de paiement Stripe (gratuit, avec le détail des taxes) envoyé au client.
  if (paymentIntentId && !intent?.receipt_email) {
    await stripe.paymentIntents.update(paymentIntentId, { receipt_email: email });
  }

  if (sent.rds_client_email_sent !== "true") {
    const siteUrl = (process.env.SITE_URL || "https://www.rds-avocats.com").replace(/\/$/, "");
    const mail = clientEmail(paid, formUrl, `${siteUrl}/${paid.locale}/avis`);
    await sendMail({ to: email, replyTo: notifyTo, ...mail });
    await markSent("rds_client_email_sent");
  }

  if (sent.rds_notify_email_sent !== "true") {
    const mail = notifyEmail(paid);
    await sendMail({ to: notifyTo, replyTo: email, ...mail });
    await markSent("rds_notify_email_sent");
  }
}
