/**
 * Témoignages clients, choisis à la main (pas de formulaire public).
 * On demande le témoignage au client, puis on le colle ici.
 *
 * Seuls les témoignages notés 4 étoiles et plus s'affichent.
 * La section reste masquée en production tant qu'il n'y en a aucun.
 *
 * Exemple :
 * {
 *   name: "Prénom N.",
 *   context: "Fondatrice, Entreprise inc.", // facultatif
 *   rating: 5,
 *   quote: "Le texte exact envoyé par le client.",
 *   lang: "fr", // langue du texte, pour l'accessibilité
 * }
 */
export interface Testimonial {
  name: string;
  context?: string;
  rating: 1 | 2 | 3 | 4 | 5;
  quote: string;
  lang: "fr" | "en";
}

export const MIN_RATING = 4;

export const testimonials: Testimonial[] = [];

export function getPublishedTestimonials(): Testimonial[] {
  return testimonials.filter((t) => t.rating >= MIN_RATING);
}
