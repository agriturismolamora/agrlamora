"use client";

import { useCallback, useState } from "react";
import { BBIT_HIDDEN_CLASS, BbitInlineWidget, hasBbitOffers } from "@/components/bbit-inline-widget";
import { BBIT_OFFERS_FAMILY_CSS } from "@/lib/bbit-widget-css";
import { bbitOfferteUrl } from "@/lib/bbit-widget-urls";
import { useConsent } from "@/lib/consent";

/* Sezione con il widget Offerte di bed-and-breakfast.it (pagina Offerte e
   pagina Villa Relax), nella cornice del sito. Come i last minute, compare
   solo con il consenso "Funzionali" e solo se c'è un'offerta: mai un
   riquadro vuoto né la richiesta di autorizzare i contenuti esterni. */
export function BbitOffersSection(props: { struttura: "lamora" | "villa"; label: string; heading: string }) {
  const allowed = useConsent()?.categories.functional === true;
  return allowed ? <OffersWidget {...props} /> : null;
}

function OffersWidget({ struttura, label, heading }: { struttura: "lamora" | "villa"; label: string; heading: string }) {
  const [shown, setShown] = useState(false);
  const handleContent = useCallback((body: HTMLElement) => setShown(hasBbitOffers(body)), []);
  return (
    <section className={shown ? "bg-cream-dim py-16 sm:py-20" : BBIT_HIDDEN_CLASS}>
      <div className="mx-auto max-w-[680px] px-6 sm:px-10">
        <div className="rounded-[6px] border border-ink/10 bg-cream-dim px-6 py-7 sm:px-8">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-olive-950">{label}</span>
          <h2 className="mt-2 font-display text-[22px] font-normal leading-tight text-ink [text-wrap:balance]">{heading}</h2>
          <div className="mt-5">
            <BbitInlineWidget scriptSrc={bbitOfferteUrl(struttura)} css={BBIT_OFFERS_FAMILY_CSS} minHeight={90} onContent={handleContent} />
          </div>
        </div>
      </div>
    </section>
  );
}
