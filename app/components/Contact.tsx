import { useTranslations } from "next-intl";
import { Arrow, External, SectionHead } from "./ui";
import { FIRM_EMAIL, FIRM_LINKEDIN } from "@/app/data/firm";

export default function Contact({ numeral }: { numeral: string }) {
  const t = useTranslations("Contact");

  return (
    <section id="contact" className="sec on-cr">
      <div className="wrap">
        <SectionHead numeral={numeral} label={t("label")} />
        <div className="g12" style={{ alignItems: "end", rowGap: 32 }}>
          <div className="a2-contact-main">
            <a className="a2-mail" href={`mailto:${FIRM_EMAIL}`}>
              {FIRM_EMAIL}
            </a>
          </div>
          <div className="a2-contact-side">
            <a className="arrow-link c-bx" href={FIRM_LINKEDIN} target="_blank" rel="noopener noreferrer">
              {t("linkedin")} <External />
            </a>
            <a className="btn btn--bx" href="#rendez-vous">
              {t("cta")} <Arrow />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
