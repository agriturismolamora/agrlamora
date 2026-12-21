"use client";

import { BookingModalButton } from "@/components/booking-modal-button";
import { BookingNotice } from "@/components/booking-notice";
import { CancellationLine } from "@/components/cancellation-line";
import { BOOKING_TEXT } from "@/data/booking-text";
import { nextDayInputValue, useToday } from "@/lib/date-input";
import { t } from "@/lib/dictionary";
import type { Locale } from "@/lib/i18n";
import { engineParams, setCheckIn, setStay, useStay } from "@/lib/stay-store";

const FIELD = "flex min-w-0 flex-col gap-1 rounded-[3px] border border-ink/20 bg-white px-4 py-2.5 transition-colors focus-within:border-ink/60";
const LABEL = "text-[12px] font-medium text-ink-soft";
/* 16px: sotto questa misura Safari su iPhone ingrandisce la pagina al tocco. */
const CONTROL = "min-h-[26px] w-full min-w-0 bg-transparent text-[16px] text-ink outline-none [color-scheme:light]";

/* Arrivo e partenza facoltativi: il pulsante apre sempre il motore, con le
   date se ci sono. Sono le stesse della barra di prenotazione (stay-store):
   mentre questo riquadro si vede la barra si fa da parte (`data-actions` qui,
   `data-booking-box` in availability-section.tsx). L'avviso sui cookie è
   scritto sotto il pulsante, quindi il motore si apre con un clic solo. */
export function AvailabilityForm({ locale }: { locale: Locale }) {
  const stay = useStay();
  const { checkIn, checkOut } = stay;
  const today = useToday();

  return (
    <div data-actions>
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
        <label className={FIELD}>
          <span className={LABEL}>{t("booking", "arrivo", locale)}</span>
          <input type="date" name="checkin" autoComplete="off" value={checkIn} min={today || undefined} onChange={(e) => setCheckIn(e.target.value)} className={CONTROL} />
        </label>
        <label className={FIELD}>
          <span className={LABEL}>{t("booking", "partenza", locale)}</span>
          <input
            type="date"
            name="checkout"
            autoComplete="off"
            value={checkOut}
            min={checkIn ? nextDayInputValue(checkIn) : today || undefined}
            onChange={(e) => setStay({ checkOut: e.target.value })}
            className={CONTROL}
          />
        </label>
      </div>
      <BookingModalButton
        direct
        params={engineParams(stay)}
        className="mt-3 inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-lg bg-raspberry px-6 font-sans text-[13px] font-semibold text-cream transition-[background-color,transform] duration-150 ease-out hover:bg-[#8a3844] active:scale-[0.98] motion-reduce:active:scale-100"
      >
        {BOOKING_TEXT[locale].openEngine}
        <span aria-hidden="true">→</span>
      </BookingModalButton>
      <CancellationLine locale={locale} className="mt-2 text-center text-[12.5px] leading-[1.4]" />
      <BookingNotice locale={locale} className="mt-2 text-[12px] leading-[1.6] text-ink-soft" />
    </div>
  );
}
