import { useTranslations } from "next-intl";
import { SectionHead } from "./ui";

export default function About({ numeral }: { numeral: string }) {
  const t = useTranslations("About");
  const strengths = t.raw("strengths") as Array<{ title: string; desc: string }>;

  return (
    <section id="a-propos" className="sec">
      <div className="wrap">
        <SectionHead numeral={numeral} label={t("label")} />
        <div className="g12">
          <h2 className="d-l" style={{ gridColumn: "1 / span 5" }}>
            {t("headingLine1")} {t("headingLine2")}
          </h2>
          <div className="a2-about-text">
            <p className="lead">{t("paragraph1")}</p>
            <p className="muted">
              <strong>{t("paragraph2Strong")}</strong> {t("paragraph2")}
            </p>
            <p className="muted">
              <strong>{t("paragraph3Strong")}</strong> {t("paragraph3")}
            </p>
          </div>
        </div>

        <blockquote className="a2-big-quote">
          <p>
            {t("quote")} <em>{t("quoteEmphasis")}</em>
          </p>
          <p>{t("quoteFoot")}</p>
        </blockquote>

        <ul className="a2-blocs">
          {strengths.map((s, i) => (
            <li key={s.title}>
              <span className="n" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="h4">{s.title}</h3>
              <p className="small muted">{s.desc}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
