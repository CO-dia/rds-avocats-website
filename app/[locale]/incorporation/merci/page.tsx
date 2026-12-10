import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import { Arrow } from "../../../components/ui";
import { Link } from "@/i18n/navigation";
import { FIRM_EMAIL } from "@/app/data/firm";
import { getStripe } from "@/app/lib/stripe";

type Params = Promise<{ locale: string }>;
type Search = Promise<{ session_id?: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "IncorporationThanks" });
  return { title: t("metaTitle"), robots: { index: false, follow: false } };
}

/** Courriel saisi dans Stripe Checkout, pour le rappeler au client (jamais le lien du formulaire). */
async function paidEmail(sessionId: string | undefined): Promise<string | null> {
  if (!sessionId || !/^cs_[A-Za-z0-9_]+$/.test(sessionId) || !process.env.STRIPE_SECRET_KEY) return null;
  try {
    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    return session.payment_status === "paid" ? (session.customer_details?.email ?? null) : null;
  } catch {
    return null;
  }
}

export default async function IncorporationThanksPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("IncorporationThanks");
  const email = await paidEmail((await searchParams).session_id);

  return (
    <>
      <Header />
      <main className="rds">
        <section className="sec on-cr inc-thanks">
          <div className="wrap">
            <p className="eyebrow c-bx">{t("label")}</p>
            <h1 className="d-l">{t("heading")}</h1>
            <p className="lead">
              {email ? t.rich("sentTo", { email, strong: (c) => <strong>{c}</strong> }) : t("sent")}
            </p>
            <p className="muted">{t("next")}</p>
            <p className="small muted">{t("spam", { email: FIRM_EMAIL })}</p>
            <Link href="/" className="btn btn--bx">
              {t("back")} <Arrow />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
