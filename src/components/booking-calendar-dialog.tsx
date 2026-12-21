"use client";

import { useEffect, useRef } from "react";
import { BookingModalButton } from "@/components/booking-modal-button";
import { BookingNotice } from "@/components/booking-notice";
import { CancellationLine } from "@/components/cancellation-line";
import { BOOKING_TEXT } from "@/data/booking-text";
import { t } from "@/lib/dictionary";
import type { Locale } from "@/lib/i18n";
import { OPEN_CALENDAR_EVENT, engineParams, useStay } from "@/lib/stay-store";
import s from "./booking-bar.module.css";

export function CloseGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
      <path d="M5 5l14 14M19 5 5 19" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/* Passo intermedio fra ogni pulsante di prenotazione del sito (barra, schede,
   offerte, blog, chat…) e il motore: l'avviso sui cookie e un pulsante. La pagina di bed-and-breakfast.it si
   carica solo dopo quel clic, nella modale di sempre (lib/rrp-widget.ts).
   Dove l'avviso è già scritto accanto al pulsante (pannello del telefono,
   riquadro della home) questo passo non serve. */
export function BookingCalendarDialog({ locale }: { locale: Locale }) {
  const text = BOOKING_TEXT[locale];
  const dialog = useRef<HTMLDialogElement>(null);
  const stay = useStay();

  useEffect(() => {
    const show = () => {
      if (!dialog.current?.open) dialog.current?.showModal();
    };
    window.addEventListener(OPEN_CALENDAR_EVENT, show);
    return () => window.removeEventListener(OPEN_CALENDAR_EVENT, show);
  }, []);

  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      className={s.dialog}
      aria-labelledby="booking-calendar-title"
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div className={s.head}>
        <h2 id="booking-calendar-title">{text.check}</h2>
        <button type="button" aria-label={t("nav", "chiudi", locale)} onClick={close}>
          <CloseGlyph />
        </button>
      </div>
      <div className={s.body}>
        <BookingNotice locale={locale} onLeave={close} className={s.notice} />
        {stay.ages.length > 0 && <p className={s.note}>{text.childrenNote}</p>}
        <BookingModalButton direct params={engineParams(stay)} onClick={close} className={s.primary}>
          {text.openEngine}
        </BookingModalButton>
        <CancellationLine locale={locale} onNavigate={close} className={s.cancellation} />
      </div>
    </dialog>
  );
}
