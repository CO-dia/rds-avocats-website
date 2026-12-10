import Stripe from "stripe";
import { INCORPORATION_OFFER } from "@/app/data/incorporation";

let client: Stripe | null = null;

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY manquante");
  client ??= new Stripe(key);
  return client;
}

/**
 * Taux TPS (5 %) + TVQ (9,975 %) ajoutés au prix : STRIPE_TAX_RATE_IDS (« txr_…,txr_… ») s'ils sont
 * fournis, sinon ceux créés dans le compte Stripe (voir INCORPORATION_OFFER.stripeTaxRateIds).
 */
export function quebecTaxRateIds(): string[] {
  const fromEnv = process.env.STRIPE_TAX_RATE_IDS?.split(",").map((s) => s.trim()).filter(Boolean);
  return fromEnv?.length ? fromEnv : [...INCORPORATION_OFFER.stripeTaxRateIds];
}

/**
 * Stripe Tax (calcul selon la province du client, 0,5 % de frais par transaction) seulement si
 * STRIPE_AUTOMATIC_TAX=true. Par défaut : taux fixes TPS + TVQ, sans frais.
 */
export function isAutomaticTaxEnabled(): boolean {
  return process.env.STRIPE_AUTOMATIC_TAX === "true";
}

/** Prix Stripe de l'incorporation solo (STRIPE_PRICE_ID, sinon celui créé dans le compte). */
export function incorporationPriceId(fallback: string): string {
  return process.env.STRIPE_PRICE_ID?.trim() || fallback;
}
