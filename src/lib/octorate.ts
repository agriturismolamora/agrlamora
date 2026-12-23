"use client";

/* Script Octorate (Octobook), richiesto dal titolare per il collegamento
   Octorate/Trivago. Invisibile. Fino a dicembre 2026 stava in ogni pagina
   come <script> sincrono; ora si carica SOLO quando il visitatore apre il
   motore di prenotazione, cioè dopo l'avviso sui cookie (openRoomsWidget in
   rrp-widget.ts è chiamata solo dai pulsanti `direct`, che stanno accanto a
   <BookingNotice>). Prima di quel clic il browser non contatta octorate.com
   né unpkg.com.

   Cosa fa form.js, verificato leggendone il codice (23/12/2026): a fine file
   chiama Widget.load(), che aggancia Widget.show all'evento window "load".
   Iniettato dopo il caricamento della pagina quell'evento non arriva più,
   quindi Widget.show si chiama qui a mano, una volta. show carica jquery.js
   da resx.octorate.com, poi scarica il modulo da
   book.octorate.com/octobook/site/widget/form.xhtml?sitekey=… (con tre fogli
   PrimeFlex da unpkg.com), lo mette nel contenitore e chiama Widget.form, che
   legge l'ID della struttura dall'attributo data-accomodation dell'elemento
   .octobook DENTRO quel modulo, cioè dalla risposta di Octorate, e chiede
   api.octorate.com/…/reservation/calendar/<ID>.

   «calendar/undefined»: per questa sitekey book.octorate.com risponde
   «Sitekey is invalid or missing!» (verificato il 24/09 e il 23/12/2026),
   senza alcun elemento .octobook, quindi l'ID è undefined. L'ID non è un
   attributo che passiamo noi: lo decide Octorate in base alla sitekey, e
   60754 è l'ID di bed-and-breakfast.it, che form.js non legge. Finché
   Octorate non dà una sitekey valida, Widget.form non parte: niente chiamata
   con undefined. Con una sitekey valida il modulo contiene .octobook con
   l'ID e tutto riparte da solo.

   Contenitore fuori schermo (left:-9999px, MAI display:none), aria-hidden e
   inert. Creato qui, in fondo al body, fuori da React: niente problemi di
   hydration. Registrato in src/data/privacy-services.ts ("octorate-widget"). */
const OCTORATE_SRC = "https://resx.octorate.com/octobook/resources/widget/js/form.js";
const OCTORATE_SITEKEY = "92568f100426d377bdde748789653e9b";
const CONTAINER_ID = "octorate-widget";

type OctobookWidget = {
  show?: () => void;
  form?: (url: string, container: Element) => unknown;
};

declare global {
  interface Window {
    octorate?: { octobook?: { Widget?: OctobookWidget } };
  }
}

let started = false;

export function loadOctorate() {
  if (started || typeof document === "undefined") return;
  started = true;

  const box = document.createElement("div");
  box.id = CONTAINER_ID;
  box.setAttribute("aria-hidden", "true");
  box.inert = true;
  Object.assign(box.style, { position: "absolute", left: "-9999px", top: "0", width: "360px" });
  document.body.appendChild(box);

  const script = document.createElement("script");
  script.src = OCTORATE_SRC;
  script.async = true;
  script.dataset.sitekey = OCTORATE_SITEKEY;
  script.dataset.container = CONTAINER_ID;
  script.addEventListener("load", () => {
    const widget = window.octorate?.octobook?.Widget;
    if (!widget || typeof widget.show !== "function") return;
    const form = widget.form;
    if (typeof form === "function") {
      widget.form = (url, container) => {
        if (!container?.querySelector?.(".octobook[data-accomodation]")) return;
        return form.call(widget, url, container);
      };
    }
    try {
      widget.show();
    } catch {
      // Uno script di terzi che fallisce non deve toccare il motore di prenotazione.
    }
  });
  document.body.appendChild(script);
}
