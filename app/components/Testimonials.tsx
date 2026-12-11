import { useTranslations } from "next-intl";
import { getPublishedTestimonials } from "@/app/data/testimonials";
import { Link } from "@/i18n/navigation";
import { Arrow, SectionHead } from "./ui";

/** Masquée en production tant qu'aucun témoignage (4 étoiles et +) n'est publié. */
export function shouldShowTestimonials(): boolean {
  // Masquée partout (même en local) tant qu'aucun témoignage 4★+ n'est publié.
  return getPublishedTestimonials().length > 0;
}

function Stars({ rating, label }: { rating: number; label: string }) {
  return (
    <div className="tst-stars" role="img" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
          <path
            d="M10 1.8l2.5 5.3 5.8.7-4.3 4 1.1 5.7L10 14.7l-5.1 2.8 1.1-5.7-4.3-4 5.8-.7z"
            fill={n <= rating ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </div>
  );
}

export default function Testimonials({
  numeral,
  tone = "paper",
}: {
  numeral: string;
  /** Fond de la section, pour garder l'alternance blanc / crème. */
  tone?: "paper" | "cream";
}) {
  const t = useTranslations("Testimonials");
  const items = getPublishedTestimonials();

  return (
    <section id="temoignages" className={tone === "cream" ? "sec on-cr" : "sec"}>
      <div className="wrap">
        <SectionHead numeral={numeral} label={t("label")} />
        <h2 className="d-l" style={{ marginBottom: 64, maxWidth: 820 }}>
          {t("heading")}
        </h2>

        {items.length === 0 ? (
          <p className="inc-draft">{t("emptyNotice")}</p>
        ) : (
          <div className="tst-grid">
            {items.map((item) => (
              <figure key={`${item.name}-${item.quote.slice(0, 16)}`} className="tst">
                <Stars rating={item.rating} label={t("rating", { rating: item.rating })} />
                <blockquote lang={item.lang}>
                  <p>{item.lang === "fr" ? `« ${item.quote} »` : `“${item.quote}”`}</p>
                </blockquote>
                <figcaption>
                  <strong>{item.name}</strong>
                  {item.context && <span className="small muted">{item.context}</span>}
                </figcaption>
              </figure>
            ))}
          </div>
        )}

        <Link href="/avis" className="arrow-link c-bx" style={{ marginTop: 48 }}>
          {t("cta")} <Arrow />
        </Link>
      </div>
    </section>
  );
}
