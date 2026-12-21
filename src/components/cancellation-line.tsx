"use client";

import Link from "next/link";
import { BOOKING_TEXT, TERMS_BOOKING_ANCHOR } from "@/data/booking-text";
import { withLocale, type Locale } from "@/lib/i18n";

/* «Cancellazione gratuita fino a 21 giorni prima · condizioni», accanto ai
   pulsanti di prenotazione: si tocca tutta la riga e porta al punto 3 dei
   Termini. `data-cancellation-line`: la barra del telefono si ritira quando
   vede questa riga insieme al suo pulsante (booking-bar.tsx). */
export function CancellationLine({ locale, className = "", onNavigate }: { locale: Locale; className?: string; onNavigate?: () => void }) {
  const text = BOOKING_TEXT[locale];
  return (
    <p className={className} data-cancellation-line>
      <Link
        href={`${withLocale(locale, "/termini-e-condizioni/")}#${TERMS_BOOKING_ANCHOR}`}
        onClick={onNavigate}
        className="inline-flex min-h-[26px] items-center text-ink-soft transition-colors hover:text-ink"
      >
        <span className="[text-wrap:balance]">
          {text.cancellation} · <span className="underline underline-offset-[3px]">{text.terms}</span>
        </span>
      </Link>
    </p>
  );
}
