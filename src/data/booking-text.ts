import type { Locale } from "@/lib/i18n";

/* Testi della barra di prenotazione, del pannello e dell'avviso sui cookie.
   Arrivo, partenza, adulti e bambini stanno nel dizionario (t("booking", …)).
   NON scriverci prezzi o regole del soggiorno: vengono dal motore e da
   src/data/stay-info.ts. */
export type BookingText = {
  check: string;
  request: string;
  /* Con più bambini è seguita dal numero. */
  childAge: string;
  cancellation: string;
  terms: string;
  /* Pulsante che apre il motore dopo l'avviso (anche nel riquadro della home). */
  openEngine: string;
  /* Avviso prima di aprire bed-and-breakfast.it (testi del titolare). */
  notice: string;
  /* Il motore riceve date e adulti ma ignora bambini ed età (provato il
     21/12/2026 sull'account di La Mora). */
  childrenNote: string;
};

/* Ancora del punto 3 dei Termini (prenotazione, caparra, cancellazione). */
export const TERMS_BOOKING_ANCHOR = "prenotazione-e-cancellazione";

export const BOOKING_TEXT: Record<Locale, BookingText> = {
  it: {
    check: "Verifica disponibilità",
    request: "Richiedi senza impegno",
    childAge: "Età del bambino",
    cancellation: "Cancellazione gratuita fino a 21 giorni prima",
    terms: "condizioni",
    openEngine: "Vedi prezzi e disponibilità",
    notice:
      "Il calendario è gestito da bed-and-breakfast.it: quando lo apri, il loro sito può usare cookie propri e di terzi, secondo la sua informativa.",
    childrenNote: "Nel calendario trovi già gli adulti: aggiungi lì i bambini e la loro età.",
  },
  en: {
    check: "Check availability",
    request: "Send a request",
    childAge: "Child's age",
    cancellation: "Free cancellation up to 21 days before",
    terms: "terms",
    openEngine: "See prices and availability",
    notice:
      "The calendar is run by bed-and-breakfast.it: when you open it, their site may use its own and third-party cookies, under its privacy policy.",
    childrenNote: "The number of adults is already in the calendar: add the children and their ages there.",
  },
  fr: {
    check: "Vérifier les disponibilités",
    request: "Envoyer une demande",
    childAge: "Âge de l'enfant",
    cancellation: "Annulation gratuite jusqu'à 21 jours avant",
    terms: "conditions",
    openEngine: "Voir prix et disponibilités",
    notice:
      "Le calendrier est géré par bed-and-breakfast.it : quand vous l'ouvrez, leur site peut utiliser ses propres cookies et ceux de tiers, selon sa politique de confidentialité.",
    childrenNote: "Le nombre d'adultes est déjà dans le calendrier : ajoutez-y les enfants et leur âge.",
  },
  de: {
    check: "Verfügbarkeit prüfen",
    request: "Unverbindlich anfragen",
    childAge: "Alter des Kindes",
    cancellation: "Kostenlose Stornierung bis 21 Tage vorher",
    terms: "Bedingungen",
    openEngine: "Preise und Termine ansehen",
    notice:
      "Der Kalender wird von bed-and-breakfast.it betrieben: Wenn Sie ihn öffnen, kann die Website eigene Cookies und Cookies von Drittanbietern gemäß ihrer Datenschutzerklärung verwenden.",
    childrenNote: "Die Zahl der Erwachsenen steht schon im Kalender: Bitte ergänzen Sie dort die Kinder und ihr Alter.",
  },
};
