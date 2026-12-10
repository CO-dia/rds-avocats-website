export interface Lawyer {
  slug: string;
  firstName: string;
  lastName: string;
  titleKey: string;
  company: string;
  photo: string;
  aboutPhoto?: string;
  /** Photo de la section Équipe de l'accueil (sinon aboutPhoto). */
  teamPhoto?: string;
  /** Clés de traduction de la biographie découpée (paragraphe, citation, phrase finale). */
  bioKey: string;
  quoteKey: string;
  closingKey: string;
  phones: { labelKey: string; number: string }[];
  emails: { labelKey: string; address: string }[];
  descriptionKey: string;
  calLink: string;
  socials: { platform: string; url: string; label: string }[];
}

export const lawyers: Lawyer[] = [
  {
    slug: "hanitra",
    firstName: "Hanitra",
    lastName: "Ravalimanantsoa",
    titleKey: "hanitra.title",
    company: "RDS Avocats",
    photo: "/hanitra-fiche-contact.jpg",
    aboutPhoto: "/hanitra-accueil.jpg",
    teamPhoto: "/hanitra-equipe.jpg",
    bioKey: "hanitra.bio",
    quoteKey: "hanitra.quote",
    closingKey: "hanitra.closing",
    phones: [{ labelKey: "office", number: "+1 514 569 8793" }],
    emails: [
      { labelKey: "professional", address: "hravalimanantsoa@rds-avocats.com" },
    ],
    descriptionKey: "hanitra.description",
    calLink: "https://cal.com/rds-avocats/hanitra",
    socials: [
      {
        platform: "linkedin",
        url: "https://www.linkedin.com/in/hanitra-ravalimanantsoa-5a541141",
        label: "LinkedIn",
      },
    ],
  },
];

export function getLawyerBySlug(slug: string): Lawyer | undefined {
  return lawyers.find((l) => l.slug === slug);
}

export function getAllLawyerSlugs(): string[] {
  return lawyers.map((l) => l.slug);
}
