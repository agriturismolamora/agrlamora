"use client";

import { useId } from "react";
import { BOOKING_TEXT } from "@/data/booking-text";
import { nextDayInputValue, useToday } from "@/lib/date-input";
import { t } from "@/lib/dictionary";
import type { Locale } from "@/lib/i18n";
import { CHILD_MAX_AGE, MAX_GUESTS, setCheckIn, setChildAge, setChildren, setStay, useStay } from "@/lib/stay-store";
import s from "./booking-bar.module.css";

function Count({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  const id = useId();
  return (
    <div className={s.field}>
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(Number(e.target.value))}>
        {Array.from({ length: Math.max(0, max - min) + 1 }, (_, i) => (
          <option key={i} value={min + i}>
            {min + i}
          </option>
        ))}
      </select>
    </div>
  );
}

/* Arrivo, partenza, adulti e bambini: gli stessi nella barra del computer e
   nel pannello del telefono. */
export function StayFields({ locale }: { locale: Locale }) {
  const id = useId();
  const { checkIn, checkOut, adults, ages } = useStay();
  const today = useToday();
  return (
    <>
      <div className={s.field}>
        <label htmlFor={`${id}-in`}>{t("booking", "arrivo", locale)}</label>
        <input id={`${id}-in`} type="date" autoComplete="off" min={today || undefined} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
      </div>
      <div className={s.field}>
        <label htmlFor={`${id}-out`}>{t("booking", "partenza", locale)}</label>
        <input
          id={`${id}-out`}
          type="date"
          autoComplete="off"
          min={checkIn ? nextDayInputValue(checkIn) : today ? nextDayInputValue(today) : undefined}
          value={checkOut}
          onChange={(e) => setStay({ checkOut: e.target.value })}
        />
      </div>
      <Count label={t("booking", "adulti", locale)} value={adults} min={1} max={MAX_GUESTS - ages.length} onChange={(n) => setStay({ adults: n })} />
      <Count label={t("booking", "bambini", locale)} value={ages.length} min={0} max={MAX_GUESTS - adults} onChange={setChildren} />
    </>
  );
}

/* L'età di ogni bambino. */
export function ChildAges({ locale }: { locale: Locale }) {
  const id = useId();
  const { ages } = useStay();
  if (!ages.length) return null;
  return (
    <div className={s.ages}>
      {ages.map((age, i) => (
        <div key={i} className={s.field}>
          <label htmlFor={`${id}-${i}`}>
            {BOOKING_TEXT[locale].childAge}
            {ages.length > 1 ? ` ${i + 1}` : ""}
          </label>
          <select id={`${id}-${i}`} value={age ?? ""} onChange={(e) => setChildAge(i, e.target.value === "" ? null : Number(e.target.value))}>
            <option value="">—</option>
            {Array.from({ length: CHILD_MAX_AGE + 1 }, (_, n) => (
              <option key={n} value={n}>
                {n === 0 ? "<1" : n}
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}
