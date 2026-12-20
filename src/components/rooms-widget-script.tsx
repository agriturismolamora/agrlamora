import type { Locale } from "@/lib/i18n";

/* Account bed-and-breakfast.it di La Mora (idregione 18 = Umbria). Villa
   Relax si prenota sul suo sito, villaassisi.it: qui non c'è più il suo
   motore. */
const LA_MORA_ID = "60754";
const REGIONE_ID = "18";

/* L'iframe della modale (la pagina di prenotazione del fornitore) si carica
   solo quando la modale si apre, non a ogni pagina: lo script lo scrive con
   src via document.write e il browser lo scaricava subito, nascosto, con
   circa 20 MB di foto delle camere più gli script di terzi della pagina del
   fornitore (Google Tag Manager, accesso Google/Apple, Facebook), prima di
   qualsiasi clic o consenso. Questo script, eseguito subito prima di quello
   del fornitore, intercetta UNA sola chiamata a document.write (poi rimette
   l'originale) e sposta l'URL in data-rrp-src; openRoomsWidget()
   (lib/rrp-widget.ts) lo copia in src all'apertura. Il resto del markup del
   fornitore non cambia. */
const DEFER_IFRAME = `(function(){var w=document.write;document.write=function(h){document.write=w;return w.call(document,String(h).replace('<iframe src="','<iframe data-rrp-src="'))}})();`;

function widgetSrc(struttura: string, locale: Locale) {
  return `https://www.bed-and-breakfast.it/scripts/widget/widget_frm_camere.cfm?idstruttura=${struttura}&idregione=${REGIONE_ID}&l=${locale}`;
}

/* Script camere di La Mora, ricaricato solo se cambia lingua. Tutti i CTA
   di prenotazione del sito sono BookingModalButton (booking-modal-button.tsx).
   NB: lo script del fornitore aggancia da solo la classe
   "rrp-widget-open-modal" solo agli elementi presenti al caricamento della
   pagina (verificato leggendone il codice e riprodotto nel browser: dopo
   una navigazione interna quei pulsanti non aprivano nulla), per questo
   BookingModalButton chiama anche openRoomsWidget() direttamente.

   ATTENZIONE alla stabilità di questo componente: lo script del fornitore
   usa document.write() per iniettare markup. document.write() chiamato
   DOPO che la pagina ha finito di caricare (cioè se React rimontasse
   questo script durante una navigazione client-side) fa implicitamente
   document.open(), che cancella l'intera pagina. La `key` sotto cambia
   solo con la lingua, e il cambio lingua è sempre un caricamento pieno. */
export function RoomsWidgetScript({ locale }: { locale: Locale }) {
  const struttura = LA_MORA_ID;

  return (
    <>
      <script key={`defer-${struttura}-${locale}`} dangerouslySetInnerHTML={{ __html: DEFER_IFRAME }} />
      {/* eslint-disable-next-line @next/next/no-sync-scripts */}
      <script key={`${struttura}-${locale}`} src={widgetSrc(struttura, locale)} />
    </>
  );
}
