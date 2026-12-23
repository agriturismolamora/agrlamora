"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CONSENT_TEXT } from "@/data/consent-text";
import { openCookiePreferences } from "@/lib/consent";
import { bbitRecensioniBadgeId } from "@/lib/bbit-widget-urls";
import { withLocale, type Locale } from "@/lib/i18n";

const REVIEWS_SCRIPT_SRC = "https://d117yjdt0789wg.cloudfront.net/CDN-widget/grunt/wdg-reviews.min.js";

declare global {
  interface Window {
    WdgReviews?: { wdgInit: () => void };
  }
}

const TEXT: Record<Locale, { label: string; show: string; notice: string }> = {
  it: {
    label: "Recensioni verificate",
    show: "Mostra i punteggi",
    notice: "I punteggi arrivano da bed-and-breakfast.it: quando li apri, il loro servizio riceve il tuo indirizzo IP e può usare cookie, secondo la sua informativa.",
  },
  en: {
    label: "Verified reviews",
    show: "Show the scores",
    notice: "The scores come from bed-and-breakfast.it: when you open them, their service receives your IP address and may use cookies, under its privacy policy.",
  },
  fr: {
    label: "Avis vérifiés",
    show: "Afficher les notes",
    notice: "Les notes viennent de bed-and-breakfast.it : quand vous les ouvrez, leur service reçoit votre adresse IP et peut utiliser des cookies, selon sa politique de confidentialité.",
  },
  de: {
    label: "Verifizierte Bewertungen",
    show: "Bewertungen anzeigen",
    notice: "Die Bewertungen kommen von bed-and-breakfast.it: Wenn Sie sie öffnen, erhält deren Dienst Ihre IP-Adresse und kann gemäß seiner Datenschutzerklärung Cookies verwenden.",
  },
};

/* Sotto i 1024px le tre schede (Bed-and-breakfast.it, Google, TripAdvisor)
   restano in UNA riga da scorrere col dito, come su desktop, invece di
   impilarsi (richiesta esplicita del titolare). Il widget vive in uno Shadow
   DOM aperto: creiamo noi lo shadow root prima di inizializzarlo e ci
   "adottiamo" questo foglio di stile. Il loro codice riusa lo shadow root
   esistente e lo svuota con innerHTML ad ogni aggiornamento, ma
   adoptedStyleSheets non viene toccato da innerHTML: le regole restano.
   Browser senza fogli di stile costruibili (Safari < 16.4): nessun errore,
   resta il layout originale del widget. */
const ROW_LAYOUT_CSS = `
@media (max-width: 1023.98px) {
  .rw-wrapper { max-width: none; margin: 0; padding: 5px 0; }
  .rw-chipgrid { flex-wrap: nowrap; justify-content: flex-start; margin-bottom: 10px; }
  .rw-chipgrid.rw-chipgrid-badge .rw-chip { width: 210px; flex: 0 0 auto; scroll-snap-align: start; }
  .rw-credits { text-align: left; }
  .rw-madeby { flex-direction: row; justify-content: flex-start; text-align: left; gap: .35rem; }
}`;

function adoptRowLayout(host: HTMLElement) {
  try {
    const root = host.shadowRoot ?? host.attachShadow({ mode: "open" });
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(ROW_LAYOUT_CSS);
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
  } catch {
    // Nessun supporto: il widget mantiene il suo layout (schede impilate).
  }
}

function RecensioniBadgeWidget({ locale }: { locale: Locale }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = "";
    const el = document.createElement("div");
    el.id = "wdg-reviews";
    el.dataset.id = bbitRecensioniBadgeId();
    el.dataset.lang = locale;
    el.dataset.layout = "badge";
    el.dataset.color = "green";
    container.appendChild(el);
    adoptRowLayout(el);

    // Il bundle si auto-inizializza solo su window "DOMContentLoaded" —
    // evento che, verificato direttamente, è già passato nel momento in cui
    // uno script viene inserito da un useEffect React (vale sia per una
    // navigazione client-side sia per un primo caricamento pieno, dato che
    // l'hydration React parte sempre dopo DOMContentLoaded): l'auto-init
    // del bundle quindi non scatta mai da solo, va richiamato a mano
    // tramite window.WdgReviews.wdgInit() (legge di nuovo il div
    // #wdg-reviews e il suo dataset ad ogni chiamata, quindi è sicuro
    // richiamarlo più volte, anche quando lo script è già presente da una
    // pagina precedente).
    const existingScript = document.querySelector<HTMLScriptElement>(`script[src="${REVIEWS_SCRIPT_SRC}"]`);
    if (window.WdgReviews) {
      window.WdgReviews.wdgInit();
    } else if (existingScript) {
      existingScript.addEventListener("load", () => window.WdgReviews?.wdgInit());
    } else {
      const script = document.createElement("script");
      script.src = REVIEWS_SCRIPT_SRC;
      script.addEventListener("load", () => window.WdgReviews?.wdgInit());
      document.body.appendChild(script);
    }
  }, [locale]);

  return <div ref={containerRef} />;
}

/* Badge recensioni (Bed-and-breakfast.it / Google / TripAdvisor): a
   differenza degli altri widget bed-and-breakfast.it, questo è un
   componente moderno (Shadow DOM, non document.write) — verificato
   caricandolo davvero: usa le API standard del browser, non ha la
   fragilità "silenziosamente ignorato se montato dopo il caricamento
   della pagina" degli script legacy, quindi può stare direttamente nella
   pagina senza il wrapper iframe di BbitInlineWidget.

   Collocazione: nel footer di ogni pagina (site-footer.tsx), in basso a
   destra, account La Mora. Scelta consapevole del titolare (settembre 2026) che SOSTITUISCE
   la precedente richiesta "solo pagine appartamento e Villa, mai in
   homepage": ora compare anche in home. Continua a NON sostituire la
   sezione "Ospiti e riconoscimenti" (reviews-section.tsx).
   Un solo badge per pagina: lo script cerca un unico elemento
   #wdg-reviews, quindi non va rimontato anche dentro le pagine.

   Mostra i loghi Bed-and-breakfast.it/Google/TripAdvisor: deliberatamente
   NON mascherato. È un badge di fiducia multi-piattaforma — senza i loghi
   perderebbe il senso (un punteggio senza dire da dove viene).

   Si carica SOLO dopo un clic (dicembre 2026): la sua chiamata wdgInit()
   interroga api.bed-and-breakfast.it e due CDN cloudfront.net direttamente
   dal browser del visitatore. Prima del clic, al suo posto, un riquadro
   statico con l'avviso e un pulsante, come per il calendario: nessuna
   richiesta a terzi. Il clic vale per questa visita (stato solo in memoria,
   nessuno storage) e non scrive né cambia le scelte del banner (consent.ts).

   Da lg in su etichetta a sinistra e schede a destra; sotto, etichetta
   sopra e schede in una riga scorrevole col dito (vedi ROW_LAYOUT_CSS). Il
   contenitore scorrevole si allarga fino ai bordi dello schermo (-mx) così
   le schede scorrono da bordo a bordo; scroll-px riallinea l'aggancio
   (snap) al margine del footer invece che al bordo dello schermo. */
export function RecensioniBadge({ locale }: { locale: Locale }) {
  const text = TEXT[locale];
  const consentText = CONSENT_TEXT[locale];
  const [open, setOpen] = useState(false);
  const link = "underline decoration-cream/30 underline-offset-4 transition-colors hover:text-cream";
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
      <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cream/60">{text.label}</span>
      {open ? (
        <div className="-mx-6 snap-x snap-mandatory scroll-px-6 overflow-x-auto px-6 [scrollbar-width:none] sm:-mx-10 sm:scroll-px-10 sm:px-10 lg:mx-0 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
          <RecensioniBadgeWidget locale={locale} />
        </div>
      ) : (
        <div className="flex max-w-xl flex-col items-start gap-3 rounded-sm border border-cream/15 p-4 sm:flex-row sm:items-center sm:gap-5 lg:max-w-2xl">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="min-h-11 shrink-0 rounded-sm border border-cream/40 px-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-cream transition-colors hover:border-cream hover:bg-cream/10"
          >
            {text.show}
          </button>
          <p className="text-[11px] leading-relaxed text-cream/60">
            {text.notice}{" "}
            <Link href={withLocale(locale, "/cookie-policy/")} className={link}>
              {consentText.banner.cookieLink}
            </Link>{" "}
            ·{" "}
            <button type="button" onClick={openCookiePreferences} className={link}>
              {consentText.footerLink}
            </button>
          </p>
        </div>
      )}
    </div>
  );
}
