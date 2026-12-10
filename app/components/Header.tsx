"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";

function HomeNavLink({
  hash,
  className,
  onClick,
  children,
}: {
  hash: string;
  className?: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  const pathname = usePathname();
  if (pathname === "/") {
    return (
      <a href={`#${hash}`} className={className} onClick={onClick}>
        {children}
      </a>
    );
  }
  return (
    <Link href={{ pathname: "/", hash }} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}

export default function Header() {
  const t = useTranslations("Header");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const navLinks = [
    { label: t("home"), hash: "accueil" },
    { label: t("about"), hash: "a-propos" },
    { label: t("team"), hash: "equipe" },
    { label: t("services"), hash: "services" },
    { label: t("booking"), hash: "rendez-vous" },
    { label: t("contact"), hash: "contact" },
  ];

  function switchLocale() {
    router.replace(pathname, { locale: locale === "fr" ? "en" : "fr" });
  }

  return (
    <header className="rds rds-hdr">
      <div className="wrap rds-hdr-in">
        <HomeNavLink hash="accueil" className="rds-brand">
          <Image src="/logo-mark.png" alt="" width={600} height={493} priority />
          <span>Avocats</span>
          <span className="vh">RDS Avocats</span>
        </HomeNavLink>

        <nav className="rds-nav" aria-label="Navigation principale">
          {navLinks.map((link) => (
            <HomeNavLink key={link.hash} hash={link.hash} className="lnk">
              {link.label}
            </HomeNavLink>
          ))}
        </nav>

        <div className="rds-act">
          <button type="button" className="lang" onClick={switchLocale} lang={locale === "fr" ? "en" : "fr"}>
            {t("switchLocale")}
          </button>
          <HomeNavLink hash="rendez-vous" className="btn btn--cr btn--sm">
            {t("bookCta")}
          </HomeNavLink>
          <button
            type="button"
            className="burger"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="rds-mobile-nav"
            aria-label={open ? t("closeMenu") : t("menu")}
          >
            {open ? <X size={24} strokeWidth={1.4} /> : <Menu size={24} strokeWidth={1.4} />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="rds-mobile-nav" className="rds-mnav" aria-label="Navigation principale">
          {navLinks.map((link) => (
            <HomeNavLink key={link.hash} hash={link.hash} onClick={() => setOpen(false)}>
              {link.label}
            </HomeNavLink>
          ))}
          <button
            type="button"
            className="lang"
            style={{ alignSelf: "flex-start", marginTop: 20 }}
            onClick={() => {
              switchLocale();
              setOpen(false);
            }}
          >
            {t("switchLocale")}
          </button>
          <HomeNavLink hash="rendez-vous" className="btn btn--cr" onClick={() => setOpen(false)}>
            {t("bookCta")}
          </HomeNavLink>
        </nav>
      )}
    </header>
  );
}
