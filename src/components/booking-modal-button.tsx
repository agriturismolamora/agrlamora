"use client";

import { useId, type CSSProperties, type ReactNode } from "react";
import { openRoomsWidget, type RoomsWidgetParams } from "@/lib/rrp-widget";

/* Intensità del riflesso (classe .booking-sheen in globals.css) in base
   alla palette del pulsante, per non abbassare mai il contrasto del testo:
   "soft" testo chiaro su fondo lampone/scuro, "strong" testo scuro su
   oro/caramello, "tint" pulsante a contorno su fondo chiaro. */
const SHEEN_CLASS = { soft: "", strong: "booking-sheen-strong", tint: "booking-sheen-tint" } as const;

/* Sfasamento della partenza del riflesso, 0–6,4 s, ricavato da useId():
   uguale su server e client (nessun errore di hydration) e diverso da un
   pulsante all'altro, così quelli visibili insieme non partono insieme. */
function sheenDelay(id: string): string {
  let hash = 0;
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return `${(hash % 65) / 10}s`;
}

/* Pulsante che apre la modale di prenotazione bed-and-breakfast.it, la
   stessa di "Prenota ora". Oltre alla classe rrp-widget-open-modal chiama
   direttamente openRoomsWidget(): lo script del fornitore aggancia il click
   solo agli elementi già presenti al caricamento della pagina, quindi un
   pulsante montato dopo una navigazione interna, senza questa chiamata, non
   aprirebbe nulla. Se invece lo script lo ha agganciato, i due handler fanno
   la stessa cosa (rendono visibile la modale): nessun effetto doppio.
   Tutti i CTA di prenotazione del sito passano da qui, quindi hanno tutti
   lo stesso riflesso animato (.booking-sheen). */
export function BookingModalButton({
  className = "",
  children,
  onClick,
  sheen = "soft",
  params,
  submit = false,
  onActivate,
}: {
  className?: string;
  children: ReactNode;
  onClick?: () => void;
  sheen?: keyof typeof SHEEN_CLASS;
  /* Date già scelte in pagina, passate al motore. */
  params?: RoomsWidgetParams;
  /* Barra di prenotazione: il pulsante non apre subito il motore. Con
     `submit` decide l'onSubmit del modulo, con `onActivate` la funzione data
     (il pannello del telefono): prima passa sempre l'avviso sui cookie. */
  submit?: boolean;
  onActivate?: () => void;
}) {
  const id = useId();
  function openEngine() {
    onClick?.(); // es. chiudere il popup prima di aprire la prenotazione
    openRoomsWidget(params);
  }
  // Lo script del fornitore apre la modale da ogni elemento con questa classe.
  const opensEngine = !submit && !onActivate;
  return (
    <button
      type={submit ? "submit" : "button"}
      aria-haspopup={opensEngine ? undefined : "dialog"}
      onClick={submit ? undefined : (onActivate ?? openEngine)}
      className={`${opensEngine ? "rrp-widget-open-modal " : ""}booking-sheen ${SHEEN_CLASS[sheen]} ${className}`}
      style={{ "--sheen-delay": sheenDelay(id) } as CSSProperties}
    >
      {children}
    </button>
  );
}
