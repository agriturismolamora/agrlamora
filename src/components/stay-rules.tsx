import { getStayRules, type Struttura } from "@/data/stay-info";
import type { Locale } from "@/lib/i18n";

/* Orari e condizioni del soggiorno (src/data/stay-info.ts) accanto ai punti
   in cui si prenota: scheda appartamento, riquadro prezzi della home,
   configurazioni di Villa Relax. I dati non ancora confermati non
   compaiono. */
export function StayRules({ locale, struttura, className = "" }: { locale: Locale; struttura: Struttura; className?: string }) {
  return (
    <dl className={`text-[13px] leading-[1.5] ${className}`}>
      {getStayRules(locale, struttura).map((rule) => (
        <div key={rule.id}>
          <dt className="text-ink-soft">{rule.label}</dt>{" "}
          <dd className="mt-0.5 font-semibold text-ink">
            {rule.value}
            {rule.note && <span className="mt-1 block font-normal text-ink-soft">{rule.note}</span>}
          </dd>{" "}
        </div>
      ))}
    </dl>
  );
}
