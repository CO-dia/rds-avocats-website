"use client";

import { useTranslations } from "next-intl";
import { Arrow, SectionHead } from "./ui";

type ServiceItem = { title: string; tags: string[]; note?: string; quote?: boolean };

export default function Services({ numeral }: { numeral: string }) {
  const t = useTranslations("Services");
  const items = t.raw("items") as ServiceItem[];

  function preselect(title: string) {
    window.dispatchEvent(new CustomEvent("select-service", { detail: title }));
  }

  return (
    <section id="services" className="sec">
      <div className="wrap">
        <SectionHead numeral={numeral} label={t("label")} />
        <div className="g12 a2-intro">
          <h2 className="d-l">
            {t("headingLine1")} {t("headingLine2")}
          </h2>
          <p className="lead muted">{t("subtext")}</p>
        </div>

        <div className="a2-rows">
          {items.map((item, i) => (
            <article key={item.title} className="a2-row">
              <span className="num" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="h3">{item.title}</h3>
              {item.quote ? (
                <p className="quote">{item.tags[0]}</p>
              ) : (
                <div>
                  <ul className="a2-tags">
                    {item.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                  {item.note && <p className="a2-row-note">{item.note}</p>}
                </div>
              )}
              <a className="arrow-link" href="#rendez-vous" onClick={() => preselect(item.title)}>
                {t("cta")} <Arrow />
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
