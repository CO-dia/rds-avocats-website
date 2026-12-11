import { setRequestLocale } from "next-intl/server";
import Header from "../components/Header";
import Hero from "../components/Hero";
import About from "../components/About";
import Team from "../components/Team";
import Services from "../components/Services";
import Incorporation, { shouldShowIncorporation } from "../components/Incorporation";
import Testimonials, { shouldShowTestimonials } from "../components/Testimonials";
import Booking from "../components/Booking";
import Contact from "../components/Contact";
import Footer from "../components/Footer";
import { toRoman } from "../components/ui";

// Rendu à chaque visite : la section Incorporation dépend des variables d'environnement
// du serveur (clés Stripe, SMTP), pas de celles présentes au moment du build.
export const dynamic = "force-dynamic";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Sections numérotées I., II., III.… dans l'ordre d'affichage (le hero est I).
  let n = 1;
  const next = () => toRoman(++n);

  const showIncorporation = shouldShowIncorporation();
  const showTestimonials = shouldShowTestimonials();

  return (
    <>
      <Header />
      <main className="rds">
        <Hero />
        <About numeral={next()} />
        <Team numeral={next()} />
        <Services numeral={next()} />
        {showIncorporation && <Incorporation numeral={next()} />}
        {showTestimonials && (
          <Testimonials numeral={next()} tone={showIncorporation ? "paper" : "cream"} />
        )}
        <Booking numeral={next()} />
        <Contact numeral={next()} />
      </main>
      <Footer />
    </>
  );
}
