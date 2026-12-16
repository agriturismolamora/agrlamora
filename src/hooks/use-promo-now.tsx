"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { getNowSnapshot, subscribeNow } from "@/hooks/use-now";

const ServerNow = createContext(0);

/* Ora in cui il server ha generato la pagina (serverNow(), passata da
   root-shell.tsx). Va nell'HTML insieme al contenuto, quindi il primo render
   nel browser usa la stessa ora del server: nessun errore di hydration. */
export function PromoClockProvider({ now, children }: { now: number; children: ReactNode }) {
  return <ServerNow value={now}>{children}</ServerNow>;
}

/* Ora per lo stato delle promo a tempo nei contenuti della pagina: sul
   server e durante l'hydration l'ora di generazione, poi quella del browser.
   Così un'offerta scaduta è già "conclusa" nell'HTML che leggono i motori di
   ricerca, e una che scade a pagina aperta si aggiorna da sola. */
export function usePromoNow(): number {
  const serverNow = useContext(ServerNow);
  return useSyncExternalStore(subscribeNow, getNowSnapshot, () => serverNow);
}
