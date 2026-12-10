import { useTranslations } from "next-intl";
import BookingWidget from "./BookingWidget";
import { SectionHead } from "./ui";

export default function Booking({ numeral }: { numeral: string }) {
  const t = useTranslations("Booking");

  return (
    <section id="rendez-vous" className="sec on-bx">
      <div className="wrap">
        <SectionHead numeral={numeral} label={t("label")} dark />
        <div className="g12 a2-intro">
          <h2 className="d-l c-paper">
            {t("headingLine1")} {t("headingLine2")}
          </h2>
          <p className="lead crm">{t("description")}</p>
        </div>
        <BookingWidget />
      </div>
    </section>
  );
}
