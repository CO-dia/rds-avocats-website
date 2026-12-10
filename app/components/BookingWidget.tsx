"use client";

import { useState, useEffect, useRef } from "react";
import { ChevronDown, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { getCalApi } from "@calcom/embed-react";
import { Link } from "@/i18n/navigation";
import bookingServicesData from "@/app/data/booking-services.json";
import { Arrow } from "./ui";

const consultationSlugs = [
  "hanitra-ravalimanantsoa/appel-decouverte",
  "hanitra-ravalimanantsoa/1ere-consultation-en-immigration",
  "hanitra-ravalimanantsoa/consultation-strategique",
  "hanitra-ravalimanantsoa/consultation-approfondie",
];

/** Cal.com path + query: dark theme + optional notes (embed reads path only; theme helps match overlay). */
function buildCalEmbedPath(slug: string, notes: string | null) {
  const params = new URLSearchParams();
  params.set("theme", "dark");
  if (notes) params.set("title", notes);
  return `${slug}?${params.toString()}`;
}

const calEmbedUiConfig = {
  layout: "month_view" as const,
  theme: "dark" as const,
  /** Stack slots on small widths instead of squeezing 3 columns */
  useSlotsViewOnSmallScreen: "true" as const,
};

export default function BookingWidget() {
  const t = useTranslations("Booking");
  const tServices = useTranslations("Services");

  const items = t.raw("items") as Array<{
    title: string;
    duration: string;
    price: string;
    priceNote?: string;
    desc: string;
  }>;

  const services = tServices.raw("items") as Array<{
    title: string;
    tags: string[];
  }>;

  const [selectedConsultation, setSelectedConsultation] = useState(0);
  const [selectedServiceIndex, setSelectedServiceIndex] = useState<
    number | null
  >(null);
  const [selectedSubjectValue, setSelectedSubjectValue] = useState<string>("");
  const [customService, setCustomService] = useState("");
  const [calOpen, setCalOpen] = useState(false);
  const calContainerRef = useRef<HTMLDivElement | null>(null);

  const serviceIds = Object.keys(bookingServicesData) as string[];
  const selectedServiceTitle =
    selectedServiceIndex !== null
      ? services[selectedServiceIndex]?.title
      : null;
  const isOtherService =
    selectedServiceIndex !== null &&
    serviceIds[selectedServiceIndex] === "other";
  const isOtherSubject = selectedSubjectValue === "other";
  const showCustomInput = isOtherService || isOtherSubject;

  useEffect(() => {
    (async function () {
      const cal = await getCalApi({ namespace: "appel-decouverte" });
      cal("ui", {
        hideEventTypeDetails: false,
        ...calEmbedUiConfig,
      });
    })();
  }, []);

  useEffect(() => {
    const handler = (e: Event) => {
      const title = (e as CustomEvent<string>).detail;
      const idx = services.findIndex((s) => s.title === title);
      if (idx !== -1) {
        setSelectedServiceIndex(idx);
        setSelectedSubjectValue("");
      }
    };
    window.addEventListener("select-service", handler);
    return () => window.removeEventListener("select-service", handler);
  }, [services]);

  const subjectLabel =
    selectedServiceIndex !== null &&
    selectedSubjectValue !== "" &&
    selectedSubjectValue !== "other"
      ? services[selectedServiceIndex].tags[parseInt(selectedSubjectValue, 10)]
      : null;
  const serviceNote =
    showCustomInput && customService.trim()
      ? `Service: ${selectedServiceTitle} — ${customService}`
      : selectedServiceIndex !== null && subjectLabel
        ? `Service: ${services[selectedServiceIndex].title} — ${subjectLabel}`
        : "";

  const calLink = buildCalEmbedPath(
    consultationSlugs[selectedConsultation],
    serviceNote || null,
  );

  const hasValidSubject =
    selectedSubjectValue !== "" &&
    (selectedSubjectValue !== "other" || customService.trim() !== "");
  const canBook = selectedServiceIndex !== null && hasValidSubject;

  const currentSubServiceIds =
    selectedServiceIndex !== null
      ? ((bookingServicesData as Record<string, string[]>)[
          serviceIds[selectedServiceIndex]
        ] ?? [])
      : [];
  const currentSubServiceLabels =
    selectedServiceIndex !== null ? services[selectedServiceIndex].tags : [];

  useEffect(() => {
    if (!calOpen) return;
    const node = calContainerRef.current;
    if (!node) return;

    let cancelled = false;
    node.innerHTML = "";

    (async () => {
      const cal = await getCalApi({ namespace: "appel-decouverte" });
      if (cancelled) return;
      cal("ui", {
        hideEventTypeDetails: false,
        ...calEmbedUiConfig,
      });
      cal("inline", {
        calLink,
        elementOrSelector: node,
        config: {
          layout: calEmbedUiConfig.layout,
          theme: calEmbedUiConfig.theme,
          useSlotsViewOnSmallScreen: calEmbedUiConfig.useSlotsViewOnSmallScreen,
        },
      });
    })();

    const applyIframeSizing = () => {
      const iframe = node.querySelector("iframe") as HTMLIFrameElement | null;
      if (!iframe) return false;
      iframe.style.width = "100%";
      iframe.style.maxWidth = "100%";
      iframe.style.border = "0";
      iframe.style.display = "block";
      iframe.style.backgroundColor = "transparent";
      // Payment + Stripe needs height; desktop min ~1000px so "Pay" isn’t clipped.
      // Narrow viewports use almost full height so inner Cal.com can scroll if needed.
      if (typeof window !== "undefined") {
        const gap = 16;
        const available = window.innerHeight - gap;
        const minH = window.innerWidth >= 768 ? 1000 : Math.min(available, 720);
        iframe.style.height = `${Math.max(available, minH)}px`;
      } else {
        iframe.style.height = "min(100dvh - 1rem, 1100px)";
      }
      // Must allow scrolling — required when Cal content is taller than iframe.
      iframe.setAttribute("scrolling", "yes");
      return true;
    };

    applyIframeSizing();
    const observer = new MutationObserver(() => {
      applyIframeSizing();
    });
    observer.observe(node, { childList: true, subtree: true });

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [calOpen, calLink]);

  useEffect(() => {
    if (!calOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [calOpen]);

  return (
    <>
      <div className="g12 a2-booking">
        <fieldset className="a2-cards">
          <legend className="vh">{t("formuleLegend")}</legend>
          {items.map((item, i) => {
            const isSelected = selectedConsultation === i;
            return (
              <button
                key={item.title}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedConsultation(i)}
                className="a2-card"
              >
                <span className="a2-card-top">
                  <span className="eyebrow">{item.duration}</span>
                  <span className="a2-dot" aria-hidden="true" />
                </span>
                <span className="h4">{item.title}</span>
                <span className="small">{item.desc}</span>
                <span className="price">
                  {item.price}
                  {item.priceNote && <small>({item.priceNote})</small>}
                </span>
              </button>
            );
          })}
        </fieldset>

        <div className="a2-book">
          <div className="field">
            <label className="eyebrow" htmlFor="booking-service">
              {t("serviceLabel")}
            </label>
            <div className="select-box">
              <select
                id="booking-service"
                value={selectedServiceIndex === null ? "" : selectedServiceIndex}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedServiceIndex(val === "" ? null : parseInt(val, 10));
                  setSelectedSubjectValue("");
                  if (val === "" || serviceIds[parseInt(val, 10)] !== "other") {
                    setCustomService("");
                  }
                }}
              >
                <option value="">{t("servicePlaceholder")}</option>
                {serviceIds.map((id, i) => (
                  <option key={id} value={i}>
                    {services[i].title}
                  </option>
                ))}
              </select>
              <ChevronDown size={18} strokeWidth={1.4} />
            </div>
          </div>

          {selectedServiceIndex !== null && (
            <div className="field">
              <label className="eyebrow" htmlFor="booking-subject">
                {t("subServiceLabel")}
              </label>
              <div className="select-box">
                <select
                  id="booking-subject"
                  value={selectedSubjectValue}
                  onChange={(e) => setSelectedSubjectValue(e.target.value)}
                >
                  <option value="">{t("subServicePlaceholder")}</option>
                  {currentSubServiceIds.map((_, j) => (
                    <option key={j} value={String(j)}>
                      {currentSubServiceLabels[j]}
                    </option>
                  ))}
                  <option value="other">{t("subjectOtherOption")}</option>
                </select>
                <ChevronDown size={18} strokeWidth={1.4} />
              </div>
            </div>
          )}

          {showCustomInput && (
            <input
              type="text"
              className="input"
              aria-label={t("customServicePlaceholder")}
              value={customService}
              onChange={(e) => setCustomService(e.target.value)}
              placeholder={t("customServicePlaceholder")}
            />
          )}

          <button
            disabled={!canBook}
            type="button"
            className="btn btn--bx"
            style={{ minHeight: 56 }}
            onClick={() => {
              if (canBook) setCalOpen(true);
            }}
          >
            {t("bookButton")} <Arrow />
          </button>

          <p className="small muted">
            {t.rich("legalNotice", {
              privacy: (chunks) => (
                <Link href={{ pathname: "/politique", hash: "partie-confidentialite" }}>
                  {chunks}
                </Link>
              ),
              terms: (chunks) => (
                <Link href={{ pathname: "/politique", hash: "partie-conditions" }}>
                  {chunks}
                </Link>
              ),
            })}
          </p>
        </div>
      </div>

      {calOpen && (
        <div
          className="fixed inset-0 z-100 flex items-start justify-center overflow-y-auto overscroll-y-contain bg-black/80 px-2 pb-6 pt-2 backdrop-blur-md [-webkit-overflow-scrolling:touch]"
          aria-modal="true"
          role="dialog"
        >
          <button
            type="button"
            onClick={() => setCalOpen(false)}
            className="fixed right-2 top-2 z-101 inline-flex cursor-pointer items-center gap-2 border border-white/20 bg-zinc-950/95 px-3 py-1.5 font-body text-xs font-bold uppercase tracking-widest text-white/90 shadow-lg transition-colors hover:border-accent/50 hover:text-white sm:right-3 sm:top-3"
            aria-label="Close"
          >
            <X size={14} strokeWidth={1.5} className="text-accent" />
            Fermer
          </button>

          {/* Wide shell: Cal 3-col calendar; shell must not clip — scroll = overlay + iframe */}
          <div className="mt-10 w-full max-w-[min(100vw-1rem,1320px)] shrink-0 sm:mt-12">
            <div
              id="cal-inline-container"
              className="cal-embed-shell w-full overflow-x-auto overflow-y-visible rounded-lg bg-zinc-950 ring-1 ring-white/10 shadow-2xl"
              ref={calContainerRef}
            />
          </div>
        </div>
      )}
    </>
  );
}
