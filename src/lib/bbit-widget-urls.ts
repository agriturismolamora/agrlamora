/* URL dei widget bed-and-breakfast.it di La Mora (account 60754;
   idregione 18 = Umbria). Villa Relax ha il suo sito, villaassisi.it: qui
   non ci sono più i suoi widget. */
const LA_MORA_ID = "60754";
const REGIONE_ID = "18";

export function bbitOfferteUrl(): string {
  return `https://www.bed-and-breakfast.it/scripts/widget/widget_offerte.cfm?orientamento=largo&n=5&id=${LA_MORA_ID}&idregione=${REGIONE_ID}`;
}

export function bbitLastMinuteUrl(): string {
  return `https://www.bed-and-breakfast.it/scripts/widget/widget_lastminute.cfm?orientamento=largo&n=5&id=${LA_MORA_ID}&idregione=${REGIONE_ID}&nomebeb=${encodeURIComponent("Agriturismo La Mora")}`;
}

export function bbitRecensioniBadgeId(): string {
  return `bbit${LA_MORA_ID}`;
}
