import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { lawyers } from "@/app/data/lawyers";
import { Arrow, SectionHead } from "./ui";

export default function Team({ numeral }: { numeral: string }) {
  const t = useTranslations("Team");
  const tLawyers = useTranslations("Lawyers");
  const tLawyer = useTranslations("Lawyer");

  return (
    <section id="equipe" className="sec on-cr">
      <div className="wrap">
        <SectionHead numeral={numeral} label={t("label")} />
        <div className="g12 a2-intro">
          <h2 className="d-l">
            {t("headingLine1")} {t("headingLine2")}
          </h2>
          <p className="lead muted">{t("description")}</p>
        </div>

        {lawyers.map((lawyer) => {
          const photo = lawyer.teamPhoto ?? lawyer.aboutPhoto ?? lawyer.photo;
          return (
            <article key={lawyer.slug} className="a2-lawyer">
              <div className="a2-lawyer-photo">
                <Image
                  src={photo}
                  alt={tLawyers(`${lawyer.slug}.photoAlt`)}
                  fill
                  sizes="(max-width: 760px) 100vw, 42vw"
                />
              </div>
              <div className="a2-lawyer-body">
                <p className="eyebrow muted">{lawyer.company}</p>
                <div>
                  <h3 className="h3" style={{ fontSize: "clamp(32px, 4vw, 48px)" }}>
                    {lawyer.firstName} {lawyer.lastName}
                  </h3>
                  <p className="role" style={{ marginTop: 10 }}>
                    {tLawyers(lawyer.titleKey)}
                  </p>
                </div>
                <p>{tLawyers(lawyer.bioKey)}</p>
                <p className="me">{tLawyers(lawyer.quoteKey)}</p>
                <p>{tLawyers(lawyer.closingKey)}</p>
                <dl className="a2-coords">
                  {lawyer.phones.map((p) => (
                    <div key={p.number}>
                      <dt className="eyebrow muted">{tLawyer(p.labelKey)}</dt>
                      <dd>
                        <a className="lnk" href={`tel:${p.number.replace(/\s/g, "")}`}>
                          {p.number}
                        </a>
                      </dd>
                    </div>
                  ))}
                  {lawyer.emails.map((e) => (
                    <div key={e.address}>
                      <dt className="eyebrow muted">{tLawyer(e.labelKey)}</dt>
                      <dd>
                        <a className="lnk" href={`mailto:${e.address}`}>
                          {e.address}
                        </a>
                      </dd>
                    </div>
                  ))}
                </dl>
                <Link href={`/avocats/${lawyer.slug}`} className="btn btn--line" style={{ alignSelf: "flex-start" }}>
                  {t("viewProfile")} <Arrow />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
