/**
 * Offre « Incorporation solo » : une seule personne, à la fois l'unique administrateur
 * et l'unique actionnaire de la société, au forfait de 750 $ plus taxes.
 *
 * Parcours :
 *   1. Le client clique « Payer et commencer » → /api/incorporation/checkout crée une
 *      session Stripe Checkout (750 $ + TPS + TVQ) et l'y redirige.
 *   2. Stripe collecte ses coordonnées (nom, courriel, téléphone, adresse) et le paiement.
 *   3. Stripe appelle /api/stripe/webhook → deux courriels partent par SMTP :
 *        - au client : le lien vers le formulaire d'incorporation (INCORPORATION_FORM_URL) ;
 *        - à Hanitra (NOTIFY_EMAIL) : « cette personne a payé » + ses coordonnées.
 *   4. Le client remplit le formulaire ; Hanitra vérifie le dossier.
 *
 * Le lien du formulaire n'est JAMAIS mis sur le site : il vit dans une variable
 * d'environnement et n'est envoyé qu'après paiement. Voir .env.example.
 */
export const INCORPORATION_OFFER = {
  id: "incorporation-solo",
  /** Montant avant taxes, en cents. */
  amountCents: 75000,
  currency: "cad",
  /**
   * Produit « Incorporation solo » créé dans Stripe (compte RDS Avocats inc., mode production) :
   * prod_VmnkRYUnpTJVQT, catégorie fiscale « Legal Services », prix 750,00 CAD, taxes en sus.
   * STRIPE_PRICE_ID permet de le remplacer (par ex. par un prix du mode test).
   */
  stripePriceId: "price_1UlE9MKCMc2As1VWTCXlZu5T",
  /**
   * Taux de taxe fixes créés dans Stripe, ajoutés au prix (sans frais Stripe Tax) :
   * TPS 5 % (txr_1UlEKw…) et TVQ 9,975 % (txr_1UlELU…). 750 $ → 862,31 $.
   * STRIPE_TAX_RATE_IDS permet de les remplacer.
   */
  stripeTaxRateIds: ["txr_1UlEKwKCMc2As1VWdB8WHGTq", "txr_1UlELUKCMc2As1VWf17U8ABd"],
  productName: {
    fr: "Incorporation solo — forfait (1 administrateur, 1 actionnaire)",
    en: "Solo incorporation — flat fee (1 director, 1 shareholder)",
  },
} as const;

export function formatOfferPrice(locale: string): string {
  return new Intl.NumberFormat(locale === "en" ? "en-CA" : "fr-CA", {
    style: "currency",
    currency: INCORPORATION_OFFER.currency.toUpperCase(),
    maximumFractionDigits: 0,
  }).format(INCORPORATION_OFFER.amountCents / 100);
}

/** Variables d'environnement indispensables pour encaisser ET envoyer les courriels. */
const REQUIRED_ENV = [
  "STRIPE_SECRET_KEY",
  "STRIPE_WEBHOOK_SECRET",
  "INCORPORATION_FORM_URL",
  "SMTP_HOST",
  "SMTP_USER",
  "SMTP_PASS",
  "NOTIFY_EMAIL",
] as const;

/** Noms des variables manquantes (vide = l'offre peut être vendue). */
export function missingIncorporationEnv(): string[] {
  return REQUIRED_ENV.filter((name) => !process.env[name]);
}

/**
 * Le paiement n'est ouvert que si tout est configuré : sinon un client pourrait payer
 * sans jamais recevoir son formulaire.
 */
export function isIncorporationReady(): boolean {
  return missingIncorporationEnv().length === 0;
}
