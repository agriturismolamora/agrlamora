"use client";

import Link from "next/link";
import { BOOKING_TEXT } from "@/data/booking-text";
import { CONSENT_TEXT } from "@/data/consent-text";
import { openCookiePreferences } from "@/lib/consent";
import { withLocale, type Locale } from "@/lib/i18n";

/* L'avviso sui cookie del motore di prenotazione. Informa e basta: non
   scrive né cambia le scelte del banner di La Mora (src/lib/consent.ts). */
export function BookingNotice({ locale, className = "", onLeave }: { locale: Locale; className?: string; onLeave?: () => void }) {
  const link = "underline underline-offset-2 transition-colors hover:text-raspberry";
  return (
    <p className={className} data-booking-notice>
      {BOOKING_TEXT[locale].notice}{" "}
      <Link href={withLocale(locale, "/cookie-policy/")} onClick={onLeave} className={link}>
        {CONSENT_TEXT[locale].banner.cookieLink}
      </Link>{" "}
      ·{" "}
      <button
        type="button"
        className={link}
        onClick={() => {
          // Prima si chiude la finestra: starebbe sopra il pannello delle preferenze.
          onLeave?.();
          openCookiePreferences();
        }}
      >
        {CONSENT_TEXT[locale].footerLink}
      </button>
    </p>
  );
}
