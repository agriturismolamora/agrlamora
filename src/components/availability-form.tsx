"use client";

import { useState } from "react";
import { BookingModalButton } from "@/components/booking-modal-button";
import { nextDayInputValue, useToday } from "@/lib/date-input";
import { t } from "@/lib/dictionary";
import type { Locale } from "@/lib/i18n";

const CTA: Record<Locale, string> = {
  it: "Vedi prezzi e disponibilità",
  en: "See prices and availability",
  fr: "Voir prix et disponibilités",
  de: "Preise und Termine ansehen",
};

const FIELD = "flex min-w-0 flex-col gap-1 rounded-[3px] border border-ink/20 bg-white px-4 py-2.5 transition-colors focus-within:border-ink/60";
const LABEL = "text-[12px] font-medium text-ink-soft";
/* 16px: sotto questa misura Safari su iPhone ingrandisce la pagina al tocco. */
const CONTROL = "min-h-[26px] w-full min-w-0 bg-transparent text-[16px] text-ink outline-none [color-scheme:light]";

/* Arrivo e partenza facoltativi: il pulsante apre sempre il motore, con le
   date se ci sono. Una data svuotata torna a "nessuna data" anche lì. */
export function AvailabilityForm({ locale }: { locale: Locale }) {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const today = useToday();

  function updateCheckIn(value: string) {
    setCheckIn(value);
    if (value && checkOut && checkOut <= value) setCheckOut("");
  }

  return (
    <div>
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
        <label className={FIELD}>
          <span className={LABEL}>{t("booking", "arrivo", locale)}</span>
          <input type="date" name="checkin" autoComplete="off" value={checkIn} min={today || undefined} onChange={(e) => updateCheckIn(e.target.value)} className={CONTROL} />
        </label>
        <label className={FIELD}>
          <span className={LABEL}>{t("booking", "partenza", locale)}</span>
          <input
            type="date"
            name="checkout"
            autoComplete="off"
            value={checkOut}
            min={checkIn ? nextDayInputValue(checkIn) : today || undefined}
            onChange={(e) => setCheckOut(e.target.value)}
            className={CONTROL}
          />
        </label>
      </div>
      <BookingModalButton
        params={{ checkIn, checkOut }}
        className="mt-3 inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-lg bg-raspberry px-6 font-sans text-[13px] font-semibold text-cream transition-[background-color,transform] duration-150 ease-out hover:bg-[#8a3844] active:scale-[0.98] motion-reduce:active:scale-100"
      >
        {CTA[locale]}
        <span aria-hidden="true">→</span>
      </BookingModalButton>
    </div>
  );
}
