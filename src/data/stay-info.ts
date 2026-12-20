import type { Locale } from "@/lib/i18n";

/* Regole del soggiorno di La Mora confermate dal titolare (dicembre
   2026): UNICA fonte per schede appartamenti, riquadro prezzi della home,
   FAQ e JSON-LD. Quelle di Villa Relax stanno solo su villaassisi.it.
   In pagina le mostra <StayRules> (src/components/stay-rules.tsx). */

/* Formato schema.org (checkinTime / checkoutTime). */
export const CHECK_IN_FROM = "16:00";
export const CHECK_OUT_BY = "09:30";

/* IN ATTESA DEI DATI DEL TITOLARE: finché restano null non compare nulla in
   pagina, nemmeno "da confermare". Compilati, si mostrano da soli ovunque
   ci sia <StayRules>. Non ricavarli dal brief: i soggiorni minimi scritti lì
   non sono stati riconfermati.

   Esempio di forma, NON dati reali:
   - TOURIST_TAX: { it: "…", en: "…", fr: "…", de: "…" }
   - MIN_STAY: [{ period: { it: "…", en: "…", fr: "…", de: "…" }, nights: N }] */
export const TOURIST_TAX: Record<Locale, string> | null = null;
export const MIN_STAY: { period: Record<Locale, string>; nights: number }[] | null = null;

/* CANCELLAZIONE E CAPARRA (Paolo, 16/12/2026): tutto l'anno.
   NON ancora pubblicate: lette lo stesso giorno, le condizioni del motore di
   La Mora erano diverse (dopo i 21 giorni trattiene solo l'anticipo, mai
   l'intero importo). Allineato il pannello di bed-and-breakfast.it, mettere
   `true` qui: compaiono da sole in <StayRules>, sotto il modulo richieste,
   in "Chi siamo", nei Termini, nelle FAQ e nella chat. A mano resta solo la
   riga della caparra in public/llms.txt. */
export const STAY_TERMS_PUBLISHED: boolean = false;
const DEPOSIT_PERCENT = 30;

const CANCELLATION: Record<Locale, { full: string; short: string }> = {
  it: {
    full: "Gratuita fino a 21 giorni prima dell'arrivo. Da 20 a 8 giorni prima si perde la caparra del 30%. Negli ultimi 7 giorni, o in caso di mancato arrivo, si paga l'intero importo. La tariffa non rimborsabile non si può rimborsare.",
    short: "Cancellazione gratuita fino a 21 giorni prima dell'arrivo, esclusa la tariffa non rimborsabile.",
  },
  en: {
    full: "Free up to 21 days before arrival. From 20 to 8 days before, you lose the 30% deposit. In the last 7 days, or if you don't arrive, the full amount is due. The non-refundable rate cannot be refunded.",
    short: "Free cancellation up to 21 days before arrival, except for the non-refundable rate.",
  },
  fr: {
    full: "Gratuite jusqu'à 21 jours avant l'arrivée. De 20 à 8 jours avant, l'acompte de 30 % est perdu. Dans les 7 derniers jours, ou en cas de non-présentation, le montant total est dû. Le tarif non remboursable ne peut pas être remboursé.",
    short: "Annulation gratuite jusqu'à 21 jours avant l'arrivée, sauf pour le tarif non remboursable.",
  },
  de: {
    full: "Kostenlos bis 21 Tage vor der Anreise. Von 20 bis 8 Tage vorher verfällt die Anzahlung von 30 %. In den letzten 7 Tagen oder bei Nichtanreise ist der volle Betrag fällig. Der nicht erstattbare Tarif wird nicht erstattet.",
    short: "Kostenlose Stornierung bis 21 Tage vor der Anreise, ausgenommen der nicht erstattbare Tarif.",
  },
};

/* null finché le condizioni non sono pubblicate. */
export function getCancellation(locale: Locale): { full: string; short: string } | null {
  return STAY_TERMS_PUBLISHED ? CANCELLATION[locale] : null;
}

/* Caparra e saldo: la percentuale compare solo a condizioni pubblicate.
   `line` inizia la frase, `inline` la continua, `sentence` è per FAQ e chat. */
export function getDeposit(locale: Locale): { line: string; inline: string; sentence: string } {
  const p = STAY_TERMS_PUBLISHED ? DEPOSIT_PERCENT : null;
  switch (locale) {
    case "it":
      return {
        line: `Caparra ${p ? `del ${p}% ` : ""}alla prenotazione, saldo all'arrivo`,
        inline: `caparra ${p ? `del ${p}% ` : ""}alla prenotazione, saldo all'arrivo`,
        sentence: `Alla prenotazione si versa una caparra${p ? ` del ${p}%` : ""}, il saldo si paga all'arrivo.`,
      };
    case "en":
      return {
        line: `${p ? `${p}% deposit` : "Deposit"} at booking, balance on arrival`,
        inline: `${p ? `${p}% deposit` : "deposit"} at booking, balance on arrival`,
        sentence: `A ${p ? `${p}% ` : ""}deposit is paid when you book, the balance on arrival.`,
      };
    case "fr":
      return {
        line: `Acompte ${p ? `de ${p} % ` : ""}à la réservation, solde à l'arrivée`,
        inline: `acompte ${p ? `de ${p} % ` : ""}à la réservation, solde à l'arrivée`,
        sentence: `Un acompte ${p ? `de ${p} % ` : ""}est versé à la réservation, le solde à l'arrivée.`,
      };
    case "de":
      return {
        line: `${p ? `${p} % ` : ""}Anzahlung bei Buchung, Restzahlung bei Ankunft`,
        inline: `${p ? `${p} % ` : ""}Anzahlung bei Buchung, Restzahlung bei Ankunft`,
        sentence: `Bei der Buchung wird eine Anzahlung${p ? ` von ${p} %` : ""} fällig, der Rest bei Ankunft.`,
      };
  }
}

const TEXT: Record<
  Locale,
  {
    checkIn: string;
    checkInValue: string;
    checkOut: string;
    checkOutValue: string;
    touristTax: string;
    minStay: string;
    nights: (n: number) => string;
    cancellation: string;
  }
> = {
  it: {
    checkIn: "Check-in",
    checkInValue: "Dalle 16:00 alle 24:00",
    checkOut: "Check-out",
    checkOutValue: "Entro le 9:30",
    touristTax: "Tassa di soggiorno",
    minStay: "Soggiorno minimo",
    nights: (n) => `${n} ${n === 1 ? "notte" : "notti"}`,
    cancellation: "Cancellazione",
  },
  en: {
    checkIn: "Check-in",
    checkInValue: "From 4pm to midnight",
    checkOut: "Check-out",
    checkOutValue: "By 9:30am",
    touristTax: "Tourist tax",
    minStay: "Minimum stay",
    nights: (n) => `${n} ${n === 1 ? "night" : "nights"}`,
    cancellation: "Cancellation",
  },
  fr: {
    checkIn: "Arrivée",
    checkInValue: "De 16h à minuit",
    checkOut: "Départ",
    checkOutValue: "Au plus tard à 9h30",
    touristTax: "Taxe de séjour",
    minStay: "Séjour minimum",
    nights: (n) => `${n} ${n === 1 ? "nuit" : "nuits"}`,
    cancellation: "Annulation",
  },
  de: {
    checkIn: "Check-in",
    checkInValue: "Von 16 bis 24 Uhr",
    checkOut: "Check-out",
    checkOutValue: "Bis 9:30 Uhr",
    touristTax: "Kurtaxe",
    minStay: "Mindestaufenthalt",
    nights: (n) => `${n} ${n === 1 ? "Nacht" : "Nächte"}`,
    cancellation: "Stornierung",
  },
};

export type StayRule = { id: string; label: string; value: string; note?: string };

/* Le righe da mostrare: i dati ancora a null non producono nessuna riga. */
export function getStayRules(locale: Locale): StayRule[] {
  const text = TEXT[locale];
  const tax = TOURIST_TAX;
  const minStay = MIN_STAY;
  const cancellation = getCancellation(locale);
  return [
    { id: "check-in", label: text.checkIn, value: text.checkInValue },
    { id: "check-out", label: text.checkOut, value: text.checkOutValue },
    ...(minStay ?? []).map((rule, i) => ({ id: `min-stay-${i}`, label: text.minStay, value: text.nights(rule.nights), note: rule.period[locale] })),
    ...(tax ? [{ id: "tourist-tax", label: text.touristTax, value: tax[locale] }] : []),
    ...(cancellation ? [{ id: "cancellation", label: text.cancellation, value: cancellation.full }] : []),
  ];
}
