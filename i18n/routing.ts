import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["fr", "en"],
  defaultLocale: "fr",
  // Toujours en français par défaut (/ → /fr), quelle que soit la langue du navigateur.
  localeDetection: false,
});
