"use client";

import { useSyncExternalStore } from "react";

/* Ora del browser per ciò che dipende dalla data (promo a tempo, vedi
   src/data/promo.ts). Il sito è statico: sul server e durante l'hydration
   vale null (stesso HTML su server e client, nessun errore di hydration),
   subito dopo l'ora reale. Arrotondata al minuto e aggiornata ogni minuto:
   una promo che scade a pagina aperta sparisce da sola.
   Per i testi delle promo che devono essere giusti già nell'HTML del server
   c'è usePromoNow() (use-promo-now.tsx). */
const MINUTE = 60_000;

export function subscribeNow(onChange: () => void) {
  const id = window.setInterval(onChange, MINUTE);
  return () => window.clearInterval(id);
}

export const getNowSnapshot = () => Math.floor(Date.now() / MINUTE) * MINUTE;
const getServerSnapshot = () => null;

export function useNow(): number | null {
  return useSyncExternalStore(subscribeNow, getNowSnapshot, getServerSnapshot);
}
