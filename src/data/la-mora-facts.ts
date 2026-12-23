import { APARTMENTS } from "@/data/apartments";
import type { Locale } from "@/lib/i18n";

/* I fatti di La Mora che più pagine mostrano come dato a sé (una cifra in una
   tabella, in una scheda, in /in-breve/): un solo punto da cambiare. Valori
   dal PROJECT-BRIEF.md e dalle pagine già pubblicate (dicembre 2026).

   Chi li usa: /in-breve/ (in-breve-page-view.tsx e in-breve.ts), la tabella
   della piscina (piscina-page-view.tsx), le schede della colazione
   (colazione-page-view.tsx) e le dotazioni nei dati strutturati
   (lib/structured-data.ts). Le stesse cifre compaiono anche DENTRO frasi in
   quattro lingue (FAQ della home e delle pagine, hub animali e famiglia,
   chat, meta description, articoli): se una cambia, cercarla anche lì
   (es. `grep -rn "22 kW" src`). */

export const POOL = {
  widthM: 6,
  lengthM: 12,
  /* Stagione: giorno e mese di apertura e di chiusura. */
  opens: { day: 1, month: 5 },
  closes: { day: 28, month: 9 },
  hours: { from: "09:00", to: "19:00" },
} as const;

export const BREAKFAST = {
  hours: { from: "08:00", to: "09:30" },
  /* Colazione dolce, a persona al giorno. */
  sweetPerPerson: 5,
  /* Supplemento salata, a persona. */
  savourySupplement: 10,
  /* Supplemento senza glutine, a persona. */
  glutenFreeSupplement: 5,
} as const;

/* Culla, a soggiorno. */
export const COT_PER_STAY = 15;
/* Supplemento animali, a soggiorno. */
export const PET_SUPPLEMENT_PER_STAY = 25;
/* Colonnina di ricarica di La Mora (quella di Villa Relax è da 7 kW). */
export const EV_CHARGER_KW = 22;

/* Gli appartamenti pet friendly, nell'ordine di APARTMENTS. */
export const PET_FRIENDLY_APARTMENTS = APARTMENTS.filter((a) => a.petFriendly).map((a) => a.name);

/* Ora senza lo zero iniziale ("09:00" → "9:00"), come si scrive nel testo. */
export function shortTime(time: string): string {
  return time.replace(/^0(\d)/, "$1");
}

const MONTHS: Record<Locale, string[]> = {
  it: ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  fr: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
  de: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
};

function dayMonth({ day, month }: { day: number; month: number }, locale: Locale): string {
  const name = MONTHS[locale][month - 1];
  switch (locale) {
    case "en": {
      const suffix = day % 10 === 1 && day !== 11 ? "st" : day % 10 === 2 && day !== 12 ? "nd" : day % 10 === 3 && day !== 13 ? "rd" : "th";
      return `${name} ${day}${suffix}`;
    }
    case "fr":
      return `${day === 1 ? "1er" : day} ${name}`;
    case "de":
      return `${day}. ${name}`;
    default:
      return `${day} ${name}`;
  }
}

/* "6 × 12 metri" */
export function poolSize(locale: Locale): string {
  const unit = { it: "metri", en: "metres", fr: "mètres", de: "Meter" }[locale];
  return `${POOL.widthM} × ${POOL.lengthM} ${unit}`;
}

/* "1 maggio – 28 settembre" */
export function poolSeason(locale: Locale): string {
  return `${dayMonth(POOL.opens, locale)} – ${dayMonth(POOL.closes, locale)}`;
}

/* Fascia oraria nel formato delle tabelle: "09:00 – 19:00", in francese "09h00 – 19h00". */
export function timeRange({ from, to }: { from: string; to: string }, locale: Locale, sep = " – "): string {
  const f = (t: string) => (locale === "fr" ? t.replace(":", "h") : t);
  return `${f(from)}${sep}${f(to)}`;
}

/* Prezzo nel formato delle schede: "5€" (in inglese "€5"), con "+" per i supplementi. */
export function euro(amount: number, locale: Locale, plus = false): string {
  const value = locale === "en" ? `€${amount}` : `${amount}€`;
  return plus ? `+${value}` : value;
}
