import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { FIRM_EMAIL, FIRM_LINKEDIN } from "@/app/data/firm";

export default function Footer() {
  const t = useTranslations("Footer");

  const footerLinks = [
    { label: t("home"), hash: "accueil" },
    { label: t("about"), hash: "a-propos" },
    { label: t("team"), hash: "equipe" },
    { label: t("services"), hash: "services" },
    { label: t("booking"), hash: "rendez-vous" },
  ];

  return (
    <footer className="rds on-bx a2-foot">
      <div className="wrap">
        <div className="a2-foot-grid">
          <Link href="/" className="a2-foot-brand">
            <Image src="/logo-mark.png" alt="" width={600} height={493} />
            <span>Avocats</span>
            <span className="vh">RDS Avocats</span>
          </Link>

          <nav className="a2-foot-col" aria-label={t("navigation")}>
            {footerLinks.map((link) => (
              <Link key={link.hash} href={{ pathname: "/", hash: link.hash }} className="lnk">
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="a2-foot-col">
            <a className="lnk" href={`mailto:${FIRM_EMAIL}`}>
              {FIRM_EMAIL}
            </a>
            <a className="lnk" href={FIRM_LINKEDIN} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            <Link href="/avis" className="lnk">
              {t("review")}
            </Link>
          </div>
        </div>

        <div className="a2-foot-bot">
          <p>{t("copyright", { year: new Date().getFullYear() })}</p>
          <p>
            <Link href={{ pathname: "/politique", hash: "partie-confidentialite" }}>{t("privacy")}</Link>
            {" | "}
            <Link href={{ pathname: "/politique", hash: "partie-conditions" }}>{t("terms")}</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
