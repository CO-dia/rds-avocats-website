/**
 * Témoignages clients, choisis à la main parmi les avis reçus par courriel (formulaire /avis).
 * Le courriel d'un avis publiable contient le bloc à coller ici.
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

export const testimonials: Testimonial[] = [
  // Reçu par le formulaire « Donner mon avis » le 2026-12-11, publication autorisée.
  {
    name: "Stéphanie Houle",
    rating: 5,
    quote: "Hanitra est une personne de confiance! Je vous recommande chaudement ses services",
    lang: "fr",
  },
  // Reçu par le formulaire « Donner mon avis » le 2026-12-11, publication autorisée.
  {
    name: "Jennifer Chouinard",
    rating: 5,
    quote:
      "J'ai le bonheur de côtoyer Hanitra dans le cadre de nos activités professionnelles et je peux dire que c'est une personne en qui j'ai pleinement confiance. Elle est rigoureuse, engagée et profondément humaine. Elle a sincèrement à cœur les intérêts de ses clients et fait preuve d'un grand professionnalisme dans tout ce qu'elle entreprend.\n\nC'est une personne passionnée par son travail, sur qui on peut compter. Je la recommande sans hésitation !",
    lang: "fr",
  },
];

export function getPublishedTestimonials(): Testimonial[] {
  return testimonials.filter((t) => t.rating >= MIN_RATING);
}
