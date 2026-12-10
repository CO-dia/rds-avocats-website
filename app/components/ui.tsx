import type { ReactNode } from "react";

/** Flèche au trait du système RDS (1,4 px, currentColor). */
export function Arrow({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M1 8h13M9 3l5 5-5 5" />
    </svg>
  );
}

/** Lien externe au trait. */
export function External({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M8 3H3v14h14v-5M11 3h6v6M17 3l-8 8" />
    </svg>
  );
}

/** Tête de section : « II. ———— À PROPOS ». */
export function SectionHead({ numeral, label, dark = false }: { numeral: string; label: ReactNode; dark?: boolean }) {
  return (
    <div className="a2-head">
      <span className="num">{numeral}.</span>
      <i aria-hidden="true" />
      <span className={dark ? "eyebrow crm" : "eyebrow muted"}>{label}</span>
    </div>
  );
}

const ROMAN: [number, string][] = [
  [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
];

export function toRoman(n: number): string {
  let out = "";
  for (const [v, s] of ROMAN) {
    while (n >= v) {
      out += s;
      n -= v;
    }
  }
  return out;
}
