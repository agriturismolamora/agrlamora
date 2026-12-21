"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Locale } from "@/lib/i18n";
import { withLocale } from "@/lib/i18n";
import { t } from "@/lib/dictionary";
import { getActivePromos } from "@/data/promo";
import { usePromoNow } from "@/hooks/use-promo-now";

const HERO_H1: Record<Locale, string> = {
  it: "Agriturismo La Mora — Appartamenti indipendenti ad Assisi, Umbria",
  en: "Agriturismo La Mora — Independent apartments in Assisi, Umbria",
  fr: "Agriturismo La Mora — Appartements indépendants à Assise, Ombrie",
  de: "Agriturismo La Mora — Unabhängige Apartments in Assisi, Umbrien",
};

export function Hero({ locale }: { locale: Locale }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hasOffers = getActivePromos(usePromoNow()).length > 0;

  /* Il video va in loop per tutti, anche con "Riduci movimento" attivo sul
     telefono (richiesta esplicita del titolare: prima veniva messo in pausa
     in quel caso, ed era il "video fermo al primo frame" visto sull'iPhone
     di Paolo). play() esplicito come rete di sicurezza per i browser
     integrati nelle app che a volte ignorano l'attributo autoplay; se il
     sistema lo vieta (es. Risparmio energetico su iOS) resta il poster,
     nessun errore. */
  useEffect(() => {
    videoRef.current?.play().catch(() => {});
  }, []);

  return (
    <section id="section-hero" className="relative min-h-[100svh] overflow-hidden bg-olive-950">
      {/* Livello 0: fotografia/video di sfondo. */}
      <video
        ref={videoRef}
        className="absolute inset-0 z-0 h-full w-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
        poster="/videos/hero/agriturismo-la-mora-hero-poster.webp"
      >
        <source src="/videos/hero/agriturismo-la-mora-hero.webm" type="video/webm" />
        <source src="/videos/hero/agriturismo-la-mora-hero.mp4" type="video/mp4" />
      </video>

      {/* Livello 1: scrim verde scuro coerente col brand — leggibilità per
          header/logo senza appiattire la fotografia. */}
      <div
        className="absolute inset-0 z-[1]"
        aria-hidden="true"
        style={{
          background:
            "linear-gradient(180deg, rgba(28,33,23,.34) 0%, rgba(28,33,23,.20) 38%, rgba(28,33,23,.38) 72%, rgba(28,33,23,.58) 100%)",
        }}
      />

      {/* Livello 2: contenuto. Da md in su centrato sull'intera hero; su
          telefono centrato nello spazio che resta fra l'header (64px) e la
          barra di prenotazione (la sua altezza vera in --booking-bar-h). */}
      <div
        className="absolute inset-x-0 bottom-[var(--booking-bar-h,4.75rem)] top-16 z-[2] flex flex-col items-center justify-center px-6 text-center text-cream md:inset-x-auto md:bottom-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2"
      >
        <h1 className="sr-only">{HERO_H1[locale]}</h1>
        {/* Tracking ridotto sotto sm: a 0.4em su viewport stretti "ASSISI ·
            UMBRIA" andava a capo su due righe (15 caratteri + spaziatura
            estrema non ci stavano in ~320px utili) — su mobile resta su
            un'unica riga, leggibile come sulla versione desktop. */}
        <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-cream/90 sm:text-[13px] sm:tracking-[0.4em]">
          Assisi · Umbria
        </span>
        {/* Logo ingrandito su mobile, richiesta esplicita del titolare:
            290px (max 76vw per restare nei margini a 320px) sotto md; da md
            in su invariato, clamp(260px, 26vw, 370px).
            Nessun filtro CSS (prima: drop-shadow): un filter su un'immagine
            sopra un <video> in riproduzione, dentro un contenitore con
            transform, su alcuni iPhone/Android viene composto come un
            rettangolo grigio attorno al logo. Il PNG è già trasparente;
            la leggibilità la garantisce la velatura scura della hero. */}
        <Link href={withLocale(locale, "/")} aria-label={`Agriturismo La Mora — ${t("nav", "torna", locale)}`} className="mt-7 sm:mt-9">
          <Image
            src="/images/logo/logo-bianco-agriturismo-la-mora.png"
            alt="Agriturismo La Mora, Assisi - Perugia (Umbria)"
            width={370}
            height={278}
            priority
            fetchPriority="high"
            className="h-auto w-[min(290px,76vw)] md:w-[clamp(260px,26vw,370px)]"
          />
        </Link>
        {/* Solo su telefono: da md in su è un'etichetta nell'header. Sparisce
            da solo a fine promo (src/data/promo.ts). */}
        {hasOffers && (
          <Link
            href={withLocale(locale, "/offerte/offerte-in-corso/")}
            aria-label={t("nav", "offerteInCorsoAria", locale)}
            className="mt-0.5 inline-flex min-h-11 items-center text-[11px] font-medium uppercase tracking-[0.26em] text-cream/90 underline decoration-cream/40 decoration-1 underline-offset-[7px] sm:text-[13px] md:hidden"
          >
            {t("nav", "offerteInCorsoBadge", locale)}
          </Link>
        )}
      </div>
    </section>
  );
}
