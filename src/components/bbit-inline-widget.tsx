"use client";

import { useEffect, useRef, useState } from "react";
import { openCalendar } from "@/lib/stay-store";

/* Sezione di un widget che non ha (ancora) nulla da mostrare: alta zero e
   invisibile anche agli screen reader, ma larga quanto la pagina, così
   l'iframe si misura bene. Mai display:none. */
export const BBIT_HIDDEN_CLASS = "invisible h-0 overflow-hidden";

/* Il widget ha risposto con almeno un'offerta: c'è del testo e non è
   l'avviso "nessuna offerta in corso". Documento vuoto (script bloccato o
   fornitore irraggiungibile) = nessuna offerta. */
export function hasBbitOffers(body: HTMLElement): boolean {
  if (body.querySelector(".bbit_avviso")) return false;
  const copy = body.cloneNode(true) as HTMLElement;
  copy.querySelectorAll("script, style, .bbit_footer, [class*='bbit_header']").forEach((el) => el.remove());
  return copy.textContent !== null && copy.textContent.trim() !== "";
}

/* Contenitore per i widget bed-and-breakfast.it che iniettano contenuto via
   document.write (offerte, last minute, punti di interesse, richieste) —
   tutti diversi dal widget camere (rrp-widget-open-modal), che resta uno
   script persistente unico in root-shell.tsx/rooms-widget-script.tsx.

   Perché un iframe con srcDoc e non uno script diretto nella pagina:
   verificato (non solo per supposizione) che quando uno di questi script
   viene inserito nel DOM DOPO che la pagina ha già finito di caricare —
   esattamente ciò che succede ogni volta che si arriva su una pagina
   tramite una normale navigazione client-side di Next.js, non un
   caricamento pieno — il browser IGNORA silenziosamente le sue chiamate a
   document.write() (intervento noto di Chrome sugli script async):
   risultato, il widget semplicemente non appare, senza errori. Un iframe
   con srcDoc crea invece un documento sempre "fresco" ad ogni mount, dove
   lo script è sempre analizzato dal parser HTML come se fosse la prima
   volta — sicuro indipendentemente da quando/come viene montato il
   componente React. srcDoc (non src) mantiene l'iframe same-origin, quindi
   restiamo in grado di leggerne/dimensionarne l'altezza e di iniettare CSS
   di mascheramento dal nostro lato. */
export function BbitInlineWidget({
  scriptSrc,
  css,
  minHeight = 60,
  className,
  onContent,
}: {
  scriptSrc: string;
  css?: string;
  minHeight?: number;
  className?: string;
  /* Richiamata ad ogni variazione di altezza del contenuto, col body
     dell'iframe già popolato — usata da last-minute-section.tsx
     e bbit-offers-section.tsx per mostrare la sezione solo quando c'è
     un'offerta (hasBbitOffers). */
  onContent?: (body: HTMLElement) => void;
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(minHeight);

  const srcDoc = `<!DOCTYPE html><html><head><meta charset="utf-8"><base target="_blank"><style>
html,body{margin:0;padding:0;background:transparent;}
${css ?? ""}
</style></head><body>
<script src="${scriptSrc}"><\/script>
</body></html>`;

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    let ro: ResizeObserver | null = null;
    let cancelled = false;

    /* I link dentro il widget ("Valida dal…", "visualizza offerte") portano
       al calendario di bed-and-breakfast.it: passano dallo stesso avviso sui
       cookie dei pulsanti di prenotazione. */
    function onLinkClick(e: Event) {
      if (!(e.target as Element).closest?.("a[href]")) return;
      e.preventDefault();
      openCalendar();
    }

    function attach() {
      const doc = iframe?.contentDocument;
      const body = doc?.body;
      if (!body || cancelled) return;
      // Può essere richiamata più volte (documento già pronto + "load"):
      // un solo osservatore attivo, sempre sul body del documento corrente.
      ro?.disconnect();
      const update = () => {
        setHeight(Math.max(minHeight, body.scrollHeight));
        onContent?.(body);
      };
      update();
      doc.addEventListener("click", onLinkClick);
      ro = new ResizeObserver(update);
      ro.observe(body);
    }

    // Il contenuto del widget arriva col documento srcdoc: il suo "load"
    // scatta dopo che lo script (sincrono, document.write) ha scritto
    // tutto, quindi è l'innesco affidabile — ResizeObserver copre le
    // variazioni successive (immagine caricata, contenuto aggiornato).
    //
    // Due casi reali, entrambi verificati nel browser:
    // - il documento srcdoc può essere già "complete" quando QUESTO effect
    //   gira (parsing e document.write finiti prima che React committi):
    //   il suo "load" è già passato, quindi si aggancia subito;
    // - più spesso (29/09/2026, pagina home dopo il consenso) al momento
    //   del mount l'iframe contiene ancora il documento iniziale
    //   about:blank, ANCH'ESSO "complete" ma vuoto: agganciarsi a quello
    //   e saltare il listener lasciava onContent cieco per sempre (la
    //   sezione Last Minute non si accorgeva mai di "nessun last minute").
    // Quindi: aggancio immediato SOLO se il documento è davvero quello
    // srcdoc, e listener "load" registrato comunque, in ogni caso.
    iframe.addEventListener("load", attach);
    const initialDoc = iframe.contentDocument;
    if (initialDoc?.readyState === "complete" && initialDoc.URL === "about:srcdoc") {
      attach();
    }
    return () => {
      cancelled = true;
      iframe.removeEventListener("load", attach);
      ro?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minHeight]);

  return (
    <iframe
      ref={iframeRef}
      srcDoc={srcDoc}
      title="widget"
      className={className}
      style={{ width: "100%", height, border: "none", display: "block", overflow: "hidden" }}
      scrolling="no"
    />
  );
}
