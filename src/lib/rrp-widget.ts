"use client";

import { loadOctorate } from "@/lib/octorate";

/* Il modale camere (rrp-widget-open-modal, vedi rooms-widget-script.tsx)
   punta sempre allo STESSO iframe, con l'URL fissato una volta sola quando
   lo script del fornitore lo costruisce via document.write al
   caricamento della pagina — la funzione globale rrpWidgetOpenModal() non
   accetta parametri (verificato leggendo il suo codice: si limita a
   impostare la visibilità del modale). Per portare davvero le date/ospiti
   scelti nella booking bar dentro il form di prenotazione reale,
   riscriviamo noi l'src dell'iframe PRIMA di aprire il modale.

   Verificato empiricamente (navigando direttamente alla pagina di
   prenotazione del fornitore con questi query string) che checkin/checkout
   in formato DD/MM/YYYY vengono letti e pre-selezionati nel calendario
   reale, e che riscrivere gli eventuali flag esistenti (?wl&widget) in
   forma esplicita (wl=&widget=) non cambia il comportamento della pagina. */
function formatDateParam(date: string): string {
  const [year, month, day] = date.split("-");
  return `${day}/${month}/${year}`;
}

/* Date nel formato dei campi <input type="date"> ("YYYY-MM-DD"), mai come
   Date: così il giorno non slitta col fuso del visitatore. Un campo assente
   lascia l'URL com'è (chi ha già scelto le date le ritrova da qualunque
   pulsante), una stringa vuota toglie la data scelta prima. */
/* `adults`: numero di adulti già selezionato in ogni camera. Bambini ed età
   il motore non li legge dall'indirizzo (provato il 21/12/2026). */
export type RoomsWidgetParams = { checkIn?: string; checkOut?: string; adults?: number };

function setDateParam(url: URL, name: "checkin" | "checkout", value: string | undefined) {
  if (value === undefined) return;
  if (value) url.searchParams.set(name, formatDateParam(value));
  else url.searchParams.delete(name);
}

/* Tastiera nella modale del fornitore, che da sola non la gestisce: il focus
   entra sulla X, Esc chiude e alla chiusura il focus torna al pulsante di
   partenza. La X è un link "#": senza preventDefault la pagina saltava in
   cima. */
let managing = false;

function manageFocus(modal: HTMLElement) {
  if (managing) return;
  managing = true;
  const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const closeLink = modal.querySelector<HTMLElement>(".rrp-widget-modal-close");
  const stopJump = (e: Event) => e.preventDefault();
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") modal.style.visibility = "hidden";
  };
  const observer = new MutationObserver(() => {
    if (modal.style.visibility !== "hidden") return;
    observer.disconnect();
    managing = false;
    window.removeEventListener("keydown", onKey);
    closeLink?.removeEventListener("click", stopJump);
    opener?.focus({ preventScroll: true });
  });
  observer.observe(modal, { attributes: true, attributeFilter: ["style"] });
  window.addEventListener("keydown", onKey);
  closeLink?.addEventListener("click", stopJump);
  closeLink?.focus({ preventScroll: true });
}

export function openRoomsWidget(params?: RoomsWidgetParams) {
  // Octorate solo da qui: dopo l'avviso sui cookie (vedi lib/octorate.ts).
  loadOctorate();
  const modal = document.getElementById("rrpWidgetModal");
  const iframe = modal?.querySelector<HTMLIFrameElement>(".rrp-widget-iframe-form-camere");

  if (iframe) {
    // Alla prima apertura l'iframe non ha ancora src: l'URL del fornitore
    // aspetta in data-rrp-src (vedi rooms-widget-script.tsx).
    const current = iframe.getAttribute("src") || iframe.dataset.rrpSrc || "";
    try {
      const url = new URL(current);
      setDateParam(url, "checkin", params?.checkIn);
      setDateParam(url, "checkout", params?.checkOut);
      if (params?.adults) {
        url.searchParams.set("NumberRooms", "1");
        url.searchParams.set("NumberPeople", String(params.adults));
      }
      const next = url.toString();
      if (next !== iframe.getAttribute("src")) {
        // Cerchio di caricamento (globals.css) finché la pagina non arriva.
        iframe.classList.add("rrp-loading");
        iframe.addEventListener("load", () => iframe.classList.remove("rrp-loading"), { once: true });
        iframe.src = next;
      }
    } catch {
      // src non ancora valido/pronto: apriamo comunque il modale con
      // quello di default, meglio di un pulsante che non fa nulla.
    }
  }

  const win = window as typeof window & { rrpWidgetOpenModal?: () => void };
  if (typeof win.rrpWidgetOpenModal === "function") {
    win.rrpWidgetOpenModal();
  } else if (modal) {
    modal.style.visibility = "visible";
  }
  if (modal) manageFocus(modal);
}
