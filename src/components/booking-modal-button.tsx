"use client";

import { useId, type CSSProperties, type ReactNode } from "react";
import { openRoomsWidget, type RoomsWidgetParams } from "@/lib/rrp-widget";
import { openCalendar } from "@/lib/stay-store";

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

/* Tutti i pulsanti di prenotazione del sito passano da qui: hanno lo stesso
   riflesso animato (.booking-sheen) e nessuno apre il calendario di
   bed-and-breakfast.it senza l'avviso sui cookie. Di norma il clic apre la
   finestra con l'avviso (booking-calendar-dialog.tsx), e da lì il calendario.

   `direct` apre subito il calendario: SOLO dove <BookingNotice> è già scritto
   accanto al pulsante (quella finestra e il riquadro della home). Solo lì c'è
   la classe rrp-widget-open-modal: lo script del fornitore apre la modale da
   ogni elemento che la porta, saltando l'avviso. openRoomsWidget() serve
   comunque, perché lo script aggancia solo gli elementi presenti al
   caricamento della pagina. */
export function BookingModalButton({
  className = "",
  children,
  onClick,
  sheen = "soft",
  direct = false,
  params,
  submit = false,
  onActivate,
}: {
  className?: string;
  children: ReactNode;
  onClick?: () => void;
  sheen?: keyof typeof SHEEN_CLASS;
  direct?: boolean;
  /* Con `direct`: date già scelte in pagina, passate al motore. */
  params?: RoomsWidgetParams;
  /* Barra di prenotazione: con `submit` decide l'onSubmit del modulo, con
     `onActivate` la funzione data (il pannello del telefono). */
  submit?: boolean;
  onActivate?: () => void;
}) {
  const id = useId();
  function open() {
    onClick?.(); // es. chiudere il popup prima di aprire la prenotazione
    if (direct) openRoomsWidget(params);
    else openCalendar();
  }
  return (
    <button
      type={submit ? "submit" : "button"}
      aria-haspopup={direct ? undefined : "dialog"}
      onClick={submit ? undefined : (onActivate ?? open)}
      className={`${direct ? "rrp-widget-open-modal " : ""}booking-sheen ${SHEEN_CLASS[sheen]} ${className}`}
      style={{ "--sheen-delay": sheenDelay(id) } as CSSProperties}
    >
      {children}
    </button>
  );
}
