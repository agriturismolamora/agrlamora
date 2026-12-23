import Link from "next/link";
import { Reveal } from "@/components/scroll-reveal";
import { HoverFill } from "@/components/hover-fill";
import { CountUp } from "@/components/count-up";
import { StarRow } from "@/components/review-icons";
import type { Locale } from "@/lib/i18n";

/* Posizione su TripAdvisor, solo testo. Il badge grafico "N.1 Miglior
   Prezzo" è stato tolto (dicembre 2026): TripAdvisor non rilascia quel
   riconoscimento e il sito non fa confronti di prezzo. L'immagine è in
   assets-originali/, non pubblicata. */
const TRIPADVISOR_URL = "https://www.tripadvisor.it/ShowUserReviews-g187905-d1021888-r1068110253";

const TEXT: Record<Locale, { srHeading: string; label: string; rank: string; among: string; outOf: string; accordingTo: string; body: string; cta: string }> = {
  it: {
    srHeading: "Agriturismo La Mora è il numero 1 su TripAdvisor tra 38 agriturismi ad Assisi",
    label: "Riconoscimenti",
    rank: "N. 1",
    among: "su",
    outOf: "agriturismi ad Assisi",
    accordingTo: "Secondo le recensioni TripAdvisor",
    body: "Sono le recensioni degli ospiti su TripAdvisor a metterci al primo posto.",
    cta: "Leggi le recensioni",
  },
  en: {
    srHeading: "Agriturismo La Mora is ranked #1 on TripAdvisor among 38 agriturismi in Assisi",
    label: "Recognition",
    rank: "No. 1",
    among: "out of",
    outOf: "agriturismi in Assisi",
    accordingTo: "According to TripAdvisor reviews",
    body: "Our guests' reviews on TripAdvisor put us in first place.",
    cta: "Read the reviews",
  },
  fr: {
    srHeading: "Agriturismo La Mora est classé numéro 1 sur TripAdvisor parmi 38 agriturismi à Assise",
    label: "Reconnaissances",
    rank: "N° 1",
    among: "sur",
    outOf: "agriturismi à Assise",
    accordingTo: "Selon les avis TripAdvisor",
    body: "Ce sont les avis de nos hôtes sur TripAdvisor qui nous placent en première position.",
    cta: "Lire les avis",
  },
  de: {
    srHeading: "Agriturismo La Mora ist auf TripAdvisor die Nummer 1 unter 38 Agriturismi in Assisi",
    label: "Auszeichnungen",
    rank: "Nr. 1",
    among: "von",
    outOf: "Agriturismi in Assisi",
    accordingTo: "Laut TripAdvisor-Bewertungen",
    body: "Die Bewertungen unserer Gäste auf TripAdvisor bringen uns auf Platz eins.",
    cta: "Bewertungen lesen",
  },
};

export function RankingHero({ locale }: { locale: Locale }) {
  const text = TEXT[locale];
  return (
    <section id="section-ranking" aria-labelledby="ranking-heading" className="relative overflow-hidden bg-cream-dim py-24 sm:py-28">
      <h2 id="ranking-heading" className="sr-only">
        {text.srHeading}
      </h2>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-60"
        style={{ background: "radial-gradient(circle, rgba(182,146,60,0.14) 0%, rgba(182,146,60,0) 72%)" }}
      />

      <div className="relative z-[1] mx-auto flex max-w-[560px] flex-col items-center px-6 text-center sm:px-10">
        <Reveal>
          <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-olive-950">{text.label}</span>
        </Reveal>

        <Reveal delay={100}>
          <p className="mt-6 font-display text-[clamp(64px,9vw,92px)] font-normal leading-none text-ink">{text.rank}</p>
        </Reveal>

        <Reveal delay={200}>
          <p className="mt-2 font-display text-[19px] font-normal leading-[1.3] text-ink [text-wrap:balance]">
            {text.among}{" "}
            <CountUp to={38} className="lining-nums tabular-nums" /> {text.outOf}
          </p>
        </Reveal>

        <Reveal delay={280}>
          <div className="mt-5 flex flex-col items-center gap-2">
            <StarRow rating={5} size={15} locale={locale} />
            <span className="text-[10px] uppercase tracking-[0.12em] text-ink-soft">{text.accordingTo}</span>
          </div>
        </Reveal>

        <Reveal delay={360}>
          <p className="mt-6 max-w-[380px] text-[14px] leading-[1.7] text-ink-soft">
            {text.body}
          </p>
        </Reveal>

        <Reveal delay={440}>
          <Link
            href={TRIPADVISOR_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative mt-8 inline-flex items-center gap-2.5 overflow-hidden rounded-lg bg-gold px-6 min-h-11 py-3.5 font-sans text-[10px] font-semibold uppercase tracking-[0.05em] text-[#1f180e]"
          >
            <HoverFill color="#8f7330" />
            <span className="relative z-10 inline-flex items-center gap-2.5">
              {text.cta}
              <span aria-hidden="true" className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                →
              </span>
            </span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
