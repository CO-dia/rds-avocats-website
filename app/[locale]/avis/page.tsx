import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { Arrow } from "../../components/ui";
import { Link } from "@/i18n/navigation";
import { FIRM_EMAIL } from "@/app/data/firm";
import { isReviewFormReady, REVIEW_LIMITS } from "@/app/lib/reviews";

type Params = Promise<{ locale: string }>;
type Search = Promise<{ envoye?: string; erreur?: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Review" });
  return { title: t("metaTitle"), description: t("intro") };
}

function Star() {
  return (
    <svg width="34" height="34" viewBox="0 0 20 20" aria-hidden="true">
      <path
        d="M10 1.8l2.5 5.3 5.8.7-4.3 4 1.1 5.7L10 14.7l-5.1 2.8 1.1-5.7-4.3-4 5.8-.7z"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default async function ReviewPage({ params, searchParams }: { params: Params; searchParams: Search }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Review");
  const { envoye, erreur } = await searchParams;
  const ready = isReviewFormReady();
  const sent = envoye === "1";

  return (
    <>
      <Header />
      <main className="rds">
        <section id="avis" className="sec on-cr rv">
          <div className="wrap rv-grid">
            <div className="rv-intro">
              <p className="eyebrow c-bx">{t("label")}</p>
              <h1 className="d-l">{sent ? t("thanksHeading") : t("heading")}</h1>
              <p className="lead">{sent ? t("thanksText") : t("intro")}</p>
              {!sent && <p className="muted">{t("moderation")}</p>}
              {sent && (
                <Link href="/" className="btn btn--bx">
                  {t("back")} <Arrow />
                </Link>
              )}
            </div>

            {!sent && (
              <div className="rv-card">
                {!ready ? (
                  <p>
                    {t.rich("unavailable", {
                      mail: (c) => <a href={`mailto:${FIRM_EMAIL}?subject=${encodeURIComponent(t("mailSubject"))}`}>{c}</a>,
                      email: FIRM_EMAIL,
                    })}
                  </p>
                ) : (
                  <form action="/api/avis" method="post" className="rv-form">
                    <input type="hidden" name="locale" value={locale} />

                    {erreur && (
                      <p className="rv-error" role="alert">
                        {erreur === "envoi" ? t("errorSend", { email: FIRM_EMAIL }) : t("errorFields")}
                      </p>
                    )}

                    <fieldset className="field">
                      <legend className="eyebrow">{t("rating")} *</legend>
                      <div className="rv-stars">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <label key={n} className="rv-star">
                            <input type="radio" name="rating" value={n} required className="vh" />
                            <Star />
                            <span className="vh">{t("stars", { count: n })}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    <label className="field">
                      <span className="eyebrow">{t("quote")} *</span>
                      <textarea
                        name="quote"
                        className="input rv-textarea"
                        required
                        minLength={REVIEW_LIMITS.quoteMin}
                        maxLength={REVIEW_LIMITS.quoteMax}
                        rows={6}
                        placeholder={t("quotePlaceholder")}
                      />
                    </label>

                    <label className="field">
                      <span className="eyebrow">{t("name")} *</span>
                      <input
                        name="name"
                        className="input"
                        required
                        maxLength={REVIEW_LIMITS.name}
                        autoComplete="name"
                        placeholder={t("namePlaceholder")}
                      />
                    </label>

                    <label className="field">
                      <span className="eyebrow">{t("context")}</span>
                      <input
                        name="context"
                        className="input"
                        maxLength={REVIEW_LIMITS.context}
                        autoComplete="organization-title"
                        placeholder={t("contextPlaceholder")}
                      />
                    </label>

                    <label className="field">
                      <span className="eyebrow">{t("email")}</span>
                      <input
                        name="email"
                        type="email"
                        className="input"
                        maxLength={REVIEW_LIMITS.email}
                        autoComplete="email"
                      />
                      <span className="small muted">{t("emailHelp")}</span>
                    </label>

                    {/* Champ piège pour les robots, invisible pour les personnes. */}
                    <label className="rv-trap" aria-hidden="true">
                      Website
                      <input name="website" tabIndex={-1} autoComplete="off" />
                    </label>

                    <label className="rv-consent">
                      <input type="checkbox" name="consent" defaultChecked />
                      <span>{t("consent")}</span>
                    </label>

                    <button type="submit" className="btn btn--bx">
                      {t("submit")} <Arrow />
                    </button>
                    <p className="small muted">{t("privacy")}</p>
                  </form>
                )}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
