"use client";

import { useCallback, useState } from "react";
import { BBIT_HIDDEN_CLASS, BbitInlineWidget, hasBbitOffers } from "@/components/bbit-inline-widget";
import { BBIT_OFFERS_FAMILY_CSS } from "@/lib/bbit-widget-css";
import { bbitLastMinuteUrl, bbitOfferteUrl } from "@/lib/bbit-widget-urls";
import { useConsent } from "@/lib/consent";
import type { Locale } from "@/lib/i18n";

const TEXT: Record<Locale, { label: string; heading: string; body: string }> = {
  it: {
    label: "Last minute",
    heading: "Offerte last minute",
    body: "Quando si libera un posto all'ultimo momento, lo trovi qui prima che altrove.",
  },
  en: {
    label: "Last minute",
    heading: "Last-minute offers",
    body: "When a spot opens up at the last moment, you'll find it here first.",
  },
  fr: {
    label: "Dernière minute",
    heading: "Offres de dernière minute",
    body: "Quand une place se libère à la dernière minute, vous la trouvez ici en premier.",
  },
  de: {
    label: "Last Minute",
    heading: "Last-Minute-Angebote",
    body: "Wenn kurzfristig ein Platz frei wird, finden Sie ihn hier zuerst.",
  },
};

/* Testi della sezione quando, senza last minute attivi, mostra il widget
   Offerte al suo posto (solo con fallbackToOffers). Nessun dettaglio
   dell'offerta scritto qui: il contenuto è quello pubblicato da Paolo sul
   pannello bed-and-breakfast.it (oggi: -10% da 7 notti). */
const OFFERS_TEXT: Record<Locale, { label: string; heading: string; body: string }> = {
  it: {
    label: "Offerte",
    heading: "Offerte attive",
    body: "Le offerte valide in questo momento.",
  },
  en: {
    label: "Offers",
    heading: "Current offers",
    body: "The offers available right now.",
  },
  fr: {
    label: "Offres",
    heading: "Offres en cours",
    body: "Les offres valables en ce moment.",
  },
  de: {
    label: "Angebote",
    heading: "Aktuelle Angebote",
    body: "Die Angebote, die zurzeit gelten.",
  },
};

/* Sezione dedicata ai last minute: compare solo quando il widget ha
   un'offerta vera da mostrare.
   - Senza consenso "Funzionali" il widget non si carica e la sezione non
     c'è: nessun invito ad autorizzare i contenuti esterni.
   - Con il consenso il widget si carica a sezione nascosta; appena risponde
     con un'offerta la sezione compare.
   - Se risponde "Non ci sono last minute in corso" (bbit_avviso): con
     fallbackToOffers (home La Mora) si prova il widget Offerte della stessa
     struttura, così un'offerta attiva (es. -10% da 7 notti, che sul pannello
     bed-and-breakfast.it è un'"Offerta", non un "Last minute") resta
     visibile; senza (Villa Relax, che ha già la sua sezione Offerte subito
     dopo) la sezione resta nascosta. */
export function LastMinuteSection(props: { struttura: "lamora" | "villa"; locale: Locale; fallbackToOffers?: boolean }) {
  const allowed = useConsent()?.categories.functional === true;
  return allowed ? <LastMinuteWidget {...props} /> : null;
}

function LastMinuteWidget({ struttura, locale, fallbackToOffers = false }: { struttura: "lamora" | "villa"; locale: Locale; fallbackToOffers?: boolean }) {
  const [mode, setMode] = useState<"lastminute" | "offerte">("lastminute");
  const [shown, setShown] = useState<"lastminute" | "offerte" | null>(null);
  const text = mode === "offerte" ? OFFERS_TEXT[locale] : TEXT[locale];

  /* Un callback per widget: ogni iframe (key={mode}) tiene il proprio,
     quindi una risposta tardiva del last minute mentre si smonta non può
     nascondere le Offerte appena mostrate. */
  const handleLastMinute = useCallback(
    (body: HTMLElement) => {
      const hasOffers = hasBbitOffers(body);
      setShown((current) => (hasOffers ? "lastminute" : current === "lastminute" ? null : current));
      if (!hasOffers && fallbackToOffers && body.querySelector(".bbit_avviso")) setMode("offerte");
    },
    [fallbackToOffers],
  );
  const handleOffers = useCallback((body: HTMLElement) => setShown(hasBbitOffers(body) ? "offerte" : null), []);

  return (
    <section className={shown === mode ? "bg-cream py-14 sm:py-16" : BBIT_HIDDEN_CLASS}>
      <div className="mx-auto max-w-[680px] px-6 sm:px-10">
        <div className="rounded-[6px] border border-gold/40 bg-cream-dim px-6 py-7 sm:px-8">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-raspberry">{text.label}</span>
          <h2 className="mt-2 font-display text-[24px] font-normal leading-tight text-ink [text-wrap:balance]">{text.heading}</h2>
          <p className="mt-2 text-[13px] leading-[1.7] text-ink-soft">{text.body}</p>
          <div className="mt-5">
            <BbitInlineWidget
              key={mode}
              scriptSrc={mode === "offerte" ? bbitOfferteUrl(struttura) : bbitLastMinuteUrl(struttura)}
              css={BBIT_OFFERS_FAMILY_CSS}
              minHeight={90}
              onContent={mode === "offerte" ? handleOffers : handleLastMinute}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
