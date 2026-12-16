import type { ReactNode } from "react";
import { Cormorant_Garamond, Montserrat } from "next/font/google";
import "@/app/globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BookingBar } from "@/components/booking-bar";
import { ConciergeChat } from "@/components/concierge-chat";
import { BackToTop } from "@/components/back-to-top";
import { RichiesteModal } from "@/components/richieste-modal";
import { CookieConsentManager } from "@/components/cookie-consent-manager";
import { RoomsWidgetScript } from "@/components/rooms-widget-script";
import { OctorateWidgetScript } from "@/components/octorate-widget-script";
import { PromoClockProvider } from "@/hooks/use-promo-now";
import { serverNow } from "@/lib/server-now";
import type { Locale } from "@/lib/i18n";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const SKIP_LINK: Record<Locale, string> = {
  it: "Vai al contenuto principale",
  en: "Skip to main content",
  fr: "Aller au contenu principal",
  de: "Zum Hauptinhalt springen",
};

/* Shell condiviso da tutti e 4 i root layout (uno per lingua — vedi
   src/app/(it)/layout.tsx, src/app/en/layout.tsx, ecc.): ciascuno di quei
   file È un root layout Next.js a sé (nessun layout.tsx comune sopra di
   loro), per poter dichiarare <html lang="..."> corretto per la propria
   lingua — l'unico modo per avere più root layout nell'App Router. Questo
   componente evita di duplicare 4 volte il markup e i font. Il JSON-LD non
   è qui: ogni pagina stampa il proprio @graph (StructuredData). */
export function RootShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <html lang={locale} className={`${cormorant.variable} ${montserrat.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-cream text-ink">
        <a href="#main" className="skip-link">
          {SKIP_LINK[locale]}
        </a>
        <SiteHeader locale={locale} />
        <main id="main" tabIndex={-1}>
          <PromoClockProvider now={serverNow()}>{children}</PromoClockProvider>
        </main>
        {/* Anno del ©: quello della build nell'HTML statico (stesso valore
            al server e all'hydration), poi l'anno del browser (site-footer). */}
        <SiteFooter locale={locale} buildYear={new Date().getFullYear()} />
        {/* Widget di prenotazione persistente: fixed, indipendente dal flusso
            della pagina, resta visibile dalla hero fino in fondo (si dissolve
            in prossimità del footer, vedi booking-bar.tsx). Globale: presente
            su ogni pagina del sito, non solo la home. */}
        <BookingBar locale={locale} />
        <ConciergeChat locale={locale} />
        <BackToTop locale={locale} />
        {/* Pulsante flottante "Richiesta" + modulo in finestra, su ogni
            pagina (La Mora o Villa Relax in base alla route). */}
        <RichiesteModal locale={locale} />
        <CookieConsentManager locale={locale} />
        {/* Script Octorate/Trivago: invisibile, su ogni pagina (vedi
            octorate-widget-script.tsx). Indipendente dalla booking bar.
            DEVE restare PRIMA di RoomsWidgetScript: quello script fa
            document.write di div#rrpWidgetModal subito dopo di sé, e React
            tollera nodi estranei solo in CODA al body — un elemento React
            dopo di lui farebbe fallire l'hydration dell'intera pagina
            (verificato: "Hydration failed", root ri-renderizzato). */}
        <OctorateWidgetScript />
        {/* Widget camere di bed-and-breakfast.it: apre una modale di selezione
            stanze/richiesta disponibilità dai CTA di prenotazione del sito
            (BookingModalButton, vedi booking-modal-button.tsx). Deciso di
            abbandonare l'idea di un booking engine proprietario: bed-and-
            breakfast.it è ora il motore di prenotazione reale del sito,
            mascherato dietro la grafica de La Mora (vedi gli override in
            globals.css). RoomsWidgetScript sceglie lo script giusto — La
            Mora o Villa Relax, i due account sono separati — in base alla
            pagina corrente; leggi i commenti lì per il motivo per cui non
            può essere un semplice script fisso. */}
        <RoomsWidgetScript locale={locale} />
      </body>
    </html>
  );
}
