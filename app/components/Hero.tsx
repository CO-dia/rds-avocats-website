import Image from "next/image";
import { useTranslations } from "next-intl";
import { lawyers } from "@/app/data/lawyers";
import { Arrow } from "./ui";

export default function Hero() {
  const t = useTranslations("Hero");
  const tServices = useTranslations("Services");
  const tLawyers = useTranslations("Lawyers");
  const domains = (tServices.raw("items") as Array<{ title: string; quote?: boolean }>).filter((s) => !s.quote);
  const lead = lawyers[0];

  return (
    <section id="accueil" className="on-bx a2-hero">
      <div className="wrap">
        <div className="g12 a2-hero-grid">
          <div className="a2-hero-text">
            <p className="eyebrow crm rise">I — {t("label")}</p>
            <h1 className="d-xl rise" style={{ marginTop: 28 }}>
              {t("titleLine1")}
              <br />
              <em>{t("titleLine2")}</em>
            </h1>
            <div className="a2-goldbar draw" aria-hidden="true" />
            <p className="quote rise rise-2" style={{ color: "var(--cr)", maxWidth: 560 }}>
              {t("quote")}
            </p>
            <p className="lead crm rise rise-3" style={{ marginTop: 16, maxWidth: 520 }}>
              {t("lead")}
            </p>
            <a className="btn btn--cr rise rise-4" href="#rendez-vous" style={{ marginTop: 40 }}>
              {t("ctaBooking")} <Arrow />
            </a>
          </div>

          {lead?.aboutPhoto && (
            <figure className="a2-hero-fig rise rise-2">
              <div className="a2-frame">
                <Image
                  src={lead.aboutPhoto}
                  alt={tLawyers(`${lead.slug}.photoAlt`)}
                  fill
                  priority
                  sizes="(max-width: 760px) 90vw, 40vw"
                />
              </div>
              <figcaption className="a2-fig-cap">
                <span>
                  {lead.firstName} {lead.lastName}
                </span>
                <span className="eyebrow crm">{tLawyers(lead.titleKey)}</span>
              </figcaption>
            </figure>
          )}
        </div>

        <nav className="a2-domains" aria-label={t("domains")}>
          {domains.map((d, i) => (
            <a key={d.title} href="#services">
              <span className="num">{String(i + 1).padStart(2, "0")}</span>
              <span>{d.title}</span>
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
