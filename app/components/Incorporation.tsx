import { useLocale, useTranslations } from "next-intl";
import { formatOfferPrice, isIncorporationReady, missingIncorporationEnv } from "@/app/data/incorporation";
import { Arrow, SectionHead } from "./ui";

/**
 * Offre « Incorporation solo » (750 $ + taxes, frais gouvernementaux en sus).
 * Masquée en production tant que Stripe et le SMTP ne sont pas configurés
 * (sinon un client pourrait payer sans que personne ne soit prévenu). Visible en développement, paiement désactivé.
 */
export function shouldShowIncorporation(): boolean {
  return isIncorporationReady() || process.env.NODE_ENV !== "production";
}

export default function Incorporation({ numeral }: { numeral: string }) {
  const t = useTranslations("Incorporation");
  const locale = useLocale();
  const ready = isIncorporationReady();
  const steps = t.raw("steps") as Array<{ title: string; desc: string }>;
  const scope = t.raw("scope") as string[];

  return (
    <section id="incorporation" className="sec on-cr">
      <div className="wrap">
        <SectionHead numeral={numeral} label={t("label")} />
        <div className="g12 a2-intro">
          <h2 className="d-l">{t("heading")}</h2>
          <p className="lead muted">{t("lead")}</p>
        </div>

        <div className="g12 inc-grid">
          <ol className="inc-steps">
            {steps.map((s, i) => (
              <li key={s.title}>
                <span className="n" aria-hidden="true">
                  {i + 1}
                </span>
                <h3 className="h4">{s.title}</h3>
                <p className="muted">{s.desc}</p>
              </li>
            ))}
          </ol>

          <aside className="inc-card" aria-label={t("cardLabel")}>
            <p className="eyebrow muted">{t("cardLabel")}</p>
            <p className="inc-price">
              {formatOfferPrice(locale)}
              <span className="inc-tax">{t("taxes")}</span>
            </p>
            <ul className="inc-scope">
              {scope.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <form action="/api/incorporation/checkout" method="post">
              <input type="hidden" name="locale" value={locale} />
              <button className="btn btn--bx" type="submit" disabled={!ready}>
                {t("cta")} <Arrow />
              </button>
            </form>
            <p className="small muted">{t("note")}</p>
            <p className="small muted">{t("feeNote")}</p>
          </aside>
        </div>

        <p className="inc-notsolo">
          {t.rich("notSolo", { link: (chunks) => <a href="#rendez-vous">{chunks}</a> })}
        </p>

        {!ready && <p className="inc-draft">{t("draftNotice", { missing: missingIncorporationEnv().join(", ") })}</p>}
      </div>
    </section>
  );
}
