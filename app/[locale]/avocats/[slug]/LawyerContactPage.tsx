"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import { QRCodeSVG } from "qrcode.react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { CalendarDays, UserPlus, Share2, Phone, Mail } from "lucide-react";
import type { Lawyer } from "@/app/data/lawyers";
import { Arrow, External } from "@/app/components/ui";

function generateVCard(lawyer: Lawyer, title: string, description: string): string {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${lawyer.lastName};${lawyer.firstName};;;`,
    `FN:${lawyer.firstName} ${lawyer.lastName}`,
    `ORG:${lawyer.company}`,
    `TITLE:${title}`,
  ];
  lawyer.phones.forEach((p) => lines.push(`TEL;TYPE=WORK,VOICE:${p.number.replace(/\s/g, "")}`));
  lawyer.emails.forEach((e) => lines.push(`EMAIL;TYPE=WORK:${e.address}`));
  if (description) lines.push(`NOTE:${description.replace(/\n/g, "\\n")}`);
  lawyer.socials.forEach((s) => lines.push(`URL:${s.url}`));
  lines.push("END:VCARD");
  return lines.join("\r\n");
}

function downloadVCard(lawyer: Lawyer, title: string, description: string) {
  const blob = new Blob([generateVCard(lawyer, title, description)], { type: "text/vcard;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${lawyer.firstName}_${lawyer.lastName}.vcf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

async function shareContact(lawyer: Lawyer, title: string) {
  const url = window.location.href;
  if (navigator.share) {
    try {
      await navigator.share({ title: `${lawyer.firstName} ${lawyer.lastName} — ${lawyer.company}`, text: title, url });
    } catch {
      // Partage annulé
    }
  } else {
    await navigator.clipboard.writeText(url);
  }
}

export default function LawyerContactPage({ lawyer }: { lawyer: Lawyer }) {
  const t = useTranslations("Lawyer");
  const tLawyers = useTranslations("Lawyers");
  const locale = useLocale();
  // URL de la page pour le QR code, lue seulement côté navigateur.
  const pageUrl = useSyncExternalStore(
    () => () => {},
    () => window.location.href,
    () => "",
  );

  const title = tLawyers(lawyer.titleKey);
  const description = tLawyers(lawyer.descriptionKey);
  const profilePath = `/avocats/${lawyer.slug}`;

  return (
    <div className="rds" style={{ minHeight: "100dvh" }}>
      <header className="fa-bar">
        <div className="fa-bar-in">
          <Link href="/" className="rds-brand" aria-label="RDS Avocats — Accueil">
            <Image src="/logo-mark.png" alt="" width={600} height={493} priority style={{ height: 40 }} />
            <span style={{ fontSize: 22 }}>Avocats</span>
          </Link>
          <nav className="fx-lang" aria-label={t("languageLabel")}>
            {(["fr", "en"] as const).map((l) =>
              l === locale ? (
                <span key={l} aria-current="true">
                  {l.toUpperCase()}
                </span>
              ) : (
                <Link key={l} href={profilePath} locale={l} lang={l}>
                  {l.toUpperCase()}
                </Link>
              ),
            )}
          </nav>
        </div>
      </header>

      <main className="fa-body">
        <div className="fa-hero">
          <figure className="fa-photo rise">
            <Image
              src={lawyer.photo}
              alt={tLawyers(`${lawyer.slug}.photoAlt`)}
              fill
              priority
              sizes="(max-width: 899px) 100vw, 440px"
            />
          </figure>
        </div>

        <div className="fa-info">
          <h1>
            <span className="fa-first">{lawyer.firstName}</span>
            <span className="fa-last">{lawyer.lastName}</span>
          </h1>
          <p className="fa-role">
            <span className="eyebrow">{title}</span>
            <i aria-hidden="true" />
            <span className="eyebrow muted">{lawyer.company}</span>
          </p>

          <div className="fa-actions">
            <a className="btn btn--bx" href={lawyer.calLink} target="_blank" rel="noopener noreferrer">
              <CalendarDays size={18} strokeWidth={1.4} aria-hidden="true" />
              {t("appointment")}
            </a>
            <button className="btn btn--line" type="button" onClick={() => downloadVCard(lawyer, title, description)}>
              <UserPlus size={18} strokeWidth={1.4} aria-hidden="true" />
              {t("addContact")}
            </button>
          </div>

          <div className="fa-coords">
            {lawyer.phones.map((p) => (
              <a key={p.number} className="fx-row" href={`tel:${p.number.replace(/\s/g, "")}`}>
                <span className="ico">
                  <Phone size={20} strokeWidth={1.4} aria-hidden="true" />
                </span>
                <span>
                  <span className="eyebrow muted">{t(p.labelKey)}</span>
                  <span className="val">{p.number}</span>
                </span>
                <Arrow />
              </a>
            ))}
            {lawyer.emails.map((e) => (
              <a key={e.address} className="fx-row" href={`mailto:${e.address}`}>
                <span className="ico">
                  <Mail size={20} strokeWidth={1.4} aria-hidden="true" />
                </span>
                <span>
                  <span className="eyebrow muted">{t(e.labelKey)}</span>
                  <span className="val">{e.address}</span>
                </span>
                <Arrow />
              </a>
            ))}
          </div>

          <section className="fa-sec" aria-labelledby="fa-apropos">
            <div className="fa-sec-h">
              <span className="num">§ 1</span>
              <h2 id="fa-apropos" className="eyebrow">
                {t("about")}
              </h2>
              <i aria-hidden="true" />
            </div>
            <div className="fa-about">
              <p>{tLawyers(lawyer.bioKey)}</p>
              <p className="fa-me">{tLawyers(lawyer.quoteKey)}</p>
              <p>{tLawyers(lawyer.closingKey)}</p>
            </div>
          </section>

          {lawyer.socials.length > 0 && (
            <section className="fa-sec" aria-labelledby="fa-reseaux">
              <div className="fa-sec-h">
                <span className="num">§ 2</span>
                <h2 id="fa-reseaux" className="eyebrow">
                  {t("socials")}
                </h2>
                <i aria-hidden="true" />
              </div>
              <div style={{ borderTop: "1px solid var(--rule)" }}>
                {lawyer.socials.map((s) => (
                  <a key={s.url} className="fx-row" href={s.url} target="_blank" rel="noopener noreferrer">
                    <span className="ico">
                      <External size={18} />
                    </span>
                    <span className="val serif" style={{ fontSize: 22, margin: 0 }}>
                      {s.label}
                    </span>
                    <Arrow />
                  </a>
                ))}
              </div>
            </section>
          )}

          <div className="fa-share">
            <button className="btn btn--line" type="button" onClick={() => shareContact(lawyer, title)}>
              <Share2 size={18} strokeWidth={1.4} aria-hidden="true" />
              {t("share")}
            </button>
            {pageUrl && (
              <div className="fa-qr">
                <QRCodeSVG value={pageUrl} size={96} bgColor="#ffffff" fgColor="#6a1b2e" level="M" />
                <p className="small muted" style={{ maxWidth: 220 }}>
                  {t("scanDescription")}
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="fa-foot">
        <Link href="/" className="rds-brand" aria-label="RDS Avocats — Accueil">
          <Image src="/logo-mark.png" alt="" width={600} height={493} style={{ height: 36 }} />
          <span style={{ fontSize: 20 }}>Avocats</span>
        </Link>
      </footer>
    </div>
  );
}
