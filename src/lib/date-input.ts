"use client";

import { useSyncExternalStore } from "react";

/* Date dei campi <input type="date"> ("YYYY-MM-DD"), usate dal modulo
   richieste e dal riquadro prezzi e disponibilità della home. */

function todayInputValue() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/* "Oggi" calcolato solo nel browser: le pagine sono generate in anticipo,
   una data calcolata durante il render lato server resterebbe ferma al
   giorno della build. Sul server (e in hydration) vale "", nessun min. */
const subscribeNoop = () => () => {};
export function useToday() {
  return useSyncExternalStore(subscribeNoop, todayInputValue, () => "");
}

/* Lette come date UTC pure, così giorno successivo e numero di notti non
   slittano col fuso orario del visitatore. */
export function parseInputDate(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function nextDayInputValue(value: string) {
  const d = parseInputDate(value);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}
