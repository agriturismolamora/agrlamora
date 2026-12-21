"use client";

import { useSyncExternalStore } from "react";
import { APARTMENTS } from "@/data/apartments";
import type { RoomsWidgetParams } from "@/lib/rrp-widget";

/* Date e ospiti che chi visita sta scegliendo, condivisi da barra di
   prenotazione, pannello del telefono, riquadro della home e modulo
   richieste. Solo in memoria: niente cookie né storage (ricaricando si
   azzera), quindi nessun aggiornamento della Cookie Policy. */

/* `ages`: una voce per bambino, con gli anni compiuti; null = da scegliere. */
export type Stay = { checkIn: string; checkOut: string; adults: number; ages: readonly (number | null)[] };

export const CHILD_MAX_AGE = 17;
/* Capienza complessiva dei cinque appartamenti. */
export const MAX_GUESTS = APARTMENTS.reduce((sum, apt) => sum + apt.maxGuests, 0);

const EMPTY: Stay = { checkIn: "", checkOut: "", adults: 2, ages: [] };

let stay: Stay = EMPTY;
const listeners = new Set<() => void>();

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function setStay(part: Partial<Stay>) {
  stay = { ...stay, ...part };
  listeners.forEach((fn) => fn());
}

/* Una partenza non più valida si svuota, invece di restare sbagliata. */
export function setCheckIn(value: string) {
  setStay({ checkIn: value, ...(value && stay.checkOut && stay.checkOut <= value ? { checkOut: "" } : {}) });
}

/* Cambia il numero dei bambini: le età già scelte restano. */
export function setChildren(count: number) {
  setStay({ ages: Array.from({ length: Math.max(0, count) }, (_, i) => stay.ages[i] ?? null) });
}

export function setChildAge(index: number, age: number | null) {
  setStay({ ages: stay.ages.map((a, i) => (i === index ? age : a)) });
}

export function getStay(): Stay {
  return stay;
}

export function useStay(): Stay {
  return useSyncExternalStore(subscribe, getStay, () => EMPTY);
}

/* Parametri per il motore: date e adulti. Bambini ed età li ignora. */
export function engineParams({ checkIn, checkOut, adults }: Stay): RoomsWidgetParams {
  return { checkIn, checkOut, adults };
}

/* Eventi che aprono le finestre da qualunque punto del sito. */
export const OPEN_CALENDAR_EVENT = "la-mora:open-booking";
export const OPEN_REQUEST_EVENT = "la-mora:open-request";

/* L'avviso sui cookie, poi il motore (booking-calendar-dialog.tsx). */
export function openCalendar() {
  window.dispatchEvent(new Event(OPEN_CALENDAR_EVENT));
}
/* Il modulo richieste con date e ospiti già scelti (richieste-modal.tsx). */
export function openRequest() {
  window.dispatchEvent(new Event(OPEN_REQUEST_EVENT));
}
