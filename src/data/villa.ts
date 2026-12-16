/* Villa Relax — struttura indipendente, stessa proprietà/P.IVA di
   Agriturismo La Mora (03900200548) ma un immobile distinto, con proprio
   indirizzo. Tutti i fatti qui sotto sono stati verificati navigando
   direttamente il sito reale https://www.villaassisi.it/it/ (unica fonte,
   oltre alle foto reali in public/images/villa/) il 5 settembre 2026: nessun
   numero, configurazione o distanza è stato inventato. Il sito reale è
   costruito su piattaforma beb.it (bed-and-breakfast.it) — da lì viene anche
   il punteggio 9.7/10. Per aggiornare: modifica SOLO questo file. */

import type { Locale } from "@/lib/i18n";
import { ALT_VILLA_DINING, ALT_VILLA_POOL, type LocalizedAlt } from "@/data/photo-alts";

export type GalleryImage = { src: string; alt: string };

export const VILLA_ADDRESS = "Via di Bassano 19, 06081 Rivotorto di Assisi (PG)";
export const VILLA_MAPS_URL = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`Villa Relax, ${VILLA_ADDRESS}`);

export const VILLA_HOST_NAME = "Paolo";
export const VILLA_HOST_IMAGE = "/images/villa/paologestoreagriturismolamora.webp";

/* Logo di Villa Relax, SOLO sulle pagine Villa (il resto del sito usa quello
   di La Mora): scritte bianche su sfondi scuri e foto (hero, header sticky,
   pannello MENU, footer, filigrana), scritte nere su sfondi chiari (modulo
   richieste, JSON-LD). PNG trasparenti 800 px, ritagliati dai file del
   titolare e ridotti a 256 colori; in pagina versioni WebP già dimensionate,
   servite senza ottimizzatore (il PNG nero resta per il JSON-LD). */
export const VILLA_LOGO_ALT = "Villa Relax di Assisi";
export const VILLA_LOGO_WHITE = { src: "/images/villa/logo-villa-relax-assisi-scritte-bianche-400.webp", width: 800, height: 659 };
export const VILLA_LOGO_BLACK = { src: "/images/villa/logo-villa-relax-assisi-scritte-nere.png", width: 800, height: 658 };
export const VILLA_LOGO_BLACK_SMALL = "/images/villa/logo-villa-relax-assisi-scritte-nere-288.webp";

const VILLA_RATING_LABEL: Record<Locale, string> = {
  it: "Certificato di eccellenza 2026",
  en: "Certificate of Excellence 2026",
  fr: "Certificat d'excellence 2026",
  de: "Zertifikat für Exzellenz 2026",
};

export function getVillaRating(locale: Locale) {
  return { value: 9.7, scale: 10, label: VILLA_RATING_LABEL[locale], source: "Bed-and-Breakfast.it" };
}

export const VILLA_RATING = {
  value: 9.7,
  scale: 10,
  label: VILLA_RATING_LABEL.it,
  source: "Bed-and-Breakfast.it",
};

export const VILLA_CIN = "IT054001B501006646";

/* Non tre ville diverse: un'unica proprietà (6 camere, ciascuna con bagno e
   doccia privati) prenotabile per intero o in due porzioni più piccole. */
const VILLA_CONFIGURATIONS_BY_LOCALE: Record<
  Locale,
  { name: string; guests: number; bedrooms: number; note: string }[]
> = {
  it: [
    { name: "Porzione 6 persone", guests: 6, bedrooms: 3, note: "Una porzione della villa, con 3 delle 6 camere." },
    { name: "Porzione 10 persone", guests: 10, bedrooms: 3, note: "L'altra porzione della villa, con le restanti 3 camere." },
    { name: "Villa intera — 16 persone", guests: 16, bedrooms: 6, note: "L'intera proprietà, tutte e 6 le camere da letto, per un unico grande gruppo o due famiglie insieme." },
  ],
  en: [
    { name: "6-guest portion", guests: 6, bedrooms: 3, note: "One portion of the villa, with 3 of the 6 bedrooms." },
    { name: "10-guest portion", guests: 10, bedrooms: 3, note: "The other portion of the villa, with the remaining 3 bedrooms." },
    { name: "Whole villa — 16 guests", guests: 16, bedrooms: 6, note: "The entire property, all 6 bedrooms together, for one large group or two families sharing." },
  ],
  fr: [
    { name: "Partie 6 personnes", guests: 6, bedrooms: 3, note: "Une partie de la villa, avec 3 des 6 chambres." },
    { name: "Partie 10 personnes", guests: 10, bedrooms: 3, note: "L'autre partie de la villa, avec les 3 chambres restantes." },
    { name: "Villa entière — 16 personnes", guests: 16, bedrooms: 6, note: "La propriété entière, les 6 chambres ensemble, pour un grand groupe ou deux familles réunies." },
  ],
  de: [
    { name: "Teil für 6 Personen", guests: 6, bedrooms: 3, note: "Ein Teil der Villa, mit 3 der 6 Schlafzimmer." },
    { name: "Teil für 10 Personen", guests: 10, bedrooms: 3, note: "Der andere Teil der Villa, mit den restlichen 3 Schlafzimmern." },
    { name: "Ganze Villa — 16 Personen", guests: 16, bedrooms: 6, note: "Die gesamte Immobilie, alle 6 Schlafzimmer zusammen, für eine große Gruppe oder zwei Familien gemeinsam." },
  ],
};

export function getVillaConfigurations(locale: Locale) {
  return VILLA_CONFIGURATIONS_BY_LOCALE[locale];
}

export const VILLA_CONFIGURATIONS = VILLA_CONFIGURATIONS_BY_LOCALE.it;

export const VILLA_MAX_GUESTS = 16;

/* Colonnina di ricarica: 7 kW, confermata dal titolare il 13/10/2026 (non
   presente su villaassisi.it). Quella di La Mora è da 22 kW: le due non
   vanno mai confuse. */
export const VILLA_EV_CHARGER_KW = 7;

const VILLA_EV_CHARGER: Record<Locale, string> = {
  it: `Colonnina di ricarica elettrica da ${VILLA_EV_CHARGER_KW} kW`,
  en: `${VILLA_EV_CHARGER_KW} kW EV charging station`,
  fr: `Borne de recharge électrique de ${VILLA_EV_CHARGER_KW} kW`,
  de: `${VILLA_EV_CHARGER_KW}-kW-Ladestation für Elektroautos`,
};

export function getVillaEvCharger(locale: Locale) {
  return VILLA_EV_CHARGER[locale];
}

/* Culla: su richiesta, 15 € a soggiorno, come negli appartamenti di La
   Mora (confermato dal titolare, ottobre 2026; non presente su
   villaassisi.it). Niente seggioloni. */
export const VILLA_COT_PRICE_EUR = 15;
const VILLA_COT: Record<Locale, string> = {
  it: `Culla su richiesta, ${VILLA_COT_PRICE_EUR} € a soggiorno`,
  en: `Cot on request, €${VILLA_COT_PRICE_EUR} per stay`,
  fr: `Lit bébé sur demande, ${VILLA_COT_PRICE_EUR} € par séjour`,
  de: `Babybett auf Anfrage, ${VILLA_COT_PRICE_EUR} € pro Aufenthalt`,
};
export function getVillaCot(locale: Locale) {
  return VILLA_COT[locale];
}

const VILLA_AMENITIES_BY_LOCALE: Record<Locale, string[]> = {
  it: ["Animali ammessi", "Parcheggio privato ombreggiato", "Wi-Fi gratuito", "Giardino", "Angolo cottura", "Televisione", "Piscina privata", "Intera villa", VILLA_EV_CHARGER.it, VILLA_COT.it],
  en: ["Pets allowed", "Private shaded parking", "Free Wi-Fi", "Garden", "Kitchenette", "Television", "Private pool", "Whole villa", VILLA_EV_CHARGER.en, VILLA_COT.en],
  fr: ["Animaux acceptés", "Parking privé ombragé", "Wi-Fi gratuit", "Jardin", "Coin cuisine", "Télévision", "Piscine privée", "Villa entière", VILLA_EV_CHARGER.fr, VILLA_COT.fr],
  de: ["Haustiere erlaubt", "Privater schattiger Parkplatz", "Kostenloses WLAN", "Garten", "Kochnische", "Fernseher", "Privater Pool", "Ganze Villa", VILLA_EV_CHARGER.de, VILLA_COT.de],
};

export function getVillaAmenities(locale: Locale) {
  return VILLA_AMENITIES_BY_LOCALE[locale];
}

export const VILLA_AMENITIES = VILLA_AMENITIES_BY_LOCALE.it;

const VILLA_OUTDOOR_FEATURES_BY_LOCALE: Record<Locale, string[]> = {
  it: ["Piscina privata con lettini e sdraie", "Gazebo per aperitivi e cene a bordo vasca", "Area barbecue attrezzata", "Campo da calcetto privato in erba", "Tavolo da ping pong"],
  en: ["Private pool with sunbeds and loungers", "Gazebo for poolside drinks and dinners", "Equipped barbecue area", "Private grass five-a-side pitch", "Ping pong table"],
  fr: ["Piscine privée avec bains de soleil et transats", "Gazebo pour apéritifs et dîners au bord de la piscine", "Espace barbecue équipé", "Terrain de football privé en gazon", "Table de ping-pong"],
  de: ["Privater Pool mit Sonnenliegen", "Pavillon für Aperitifs und Abendessen am Pool", "Ausgestatteter Grillbereich", "Privater Rasenfußballplatz", "Tischtennisplatte"],
};

export function getVillaOutdoorFeatures(locale: Locale) {
  return VILLA_OUTDOOR_FEATURES_BY_LOCALE[locale];
}

export const VILLA_OUTDOOR_FEATURES = VILLA_OUTDOOR_FEATURES_BY_LOCALE.it;

/* Distanze reali dalla pagina "Zona" del sito villaassisi.it. */
const VILLA_DISTANCES_BY_LOCALE: Record<Locale, { label: string; distance: string }[]> = {
  it: [
    { label: "Terme Francescane Village (Spello)", distance: "2 km" },
    { label: "Santuario di Rivotorto", distance: "2 km" },
    { label: "Santuario di San Damiano", distance: "4 km" },
    { label: "Stazione di Assisi", distance: "5 km" },
    { label: "Eremo delle Carceri", distance: "5 km" },
    { label: "Basilica di Santa Maria degli Angeli", distance: "5 km" },
    { label: "Rocca Minore", distance: "5 km" },
    { label: "Basilica di San Francesco", distance: "6 km" },
    { label: "Umbria Fiere (Bastia Umbra)", distance: "7 km" },
    { label: "Aeroporto di Perugia — Sant'Egidio", distance: "12 km" },
  ],
  en: [
    { label: "Terme Francescane Village (Spello)", distance: "2 km" },
    { label: "Sanctuary of Rivotorto", distance: "2 km" },
    { label: "Sanctuary of San Damiano", distance: "4 km" },
    { label: "Assisi railway station", distance: "5 km" },
    { label: "Eremo delle Carceri hermitage", distance: "5 km" },
    { label: "Basilica of Santa Maria degli Angeli", distance: "5 km" },
    { label: "Rocca Minore fortress", distance: "5 km" },
    { label: "Basilica of St. Francis", distance: "6 km" },
    { label: "Umbria Fiere (Bastia Umbra)", distance: "7 km" },
    { label: "Perugia Airport — Sant'Egidio", distance: "12 km" },
  ],
  fr: [
    { label: "Terme Francescane Village (Spello)", distance: "2 km" },
    { label: "Sanctuaire de Rivotorto", distance: "2 km" },
    { label: "Sanctuaire de San Damiano", distance: "4 km" },
    { label: "Gare d'Assise", distance: "5 km" },
    { label: "Ermitage des Carceri", distance: "5 km" },
    { label: "Basilique Sainte-Marie-des-Anges", distance: "5 km" },
    { label: "Rocca Minore", distance: "5 km" },
    { label: "Basilique Saint-François", distance: "6 km" },
    { label: "Umbria Fiere (Bastia Umbra)", distance: "7 km" },
    { label: "Aéroport de Pérouse — Sant'Egidio", distance: "12 km" },
  ],
  de: [
    { label: "Terme Francescane Village (Spello)", distance: "2 km" },
    { label: "Wallfahrtskirche Rivotorto", distance: "2 km" },
    { label: "Wallfahrtskirche San Damiano", distance: "4 km" },
    { label: "Bahnhof Assisi", distance: "5 km" },
    { label: "Einsiedelei Eremo delle Carceri", distance: "5 km" },
    { label: "Basilika Santa Maria degli Angeli", distance: "5 km" },
    { label: "Festung Rocca Minore", distance: "5 km" },
    { label: "Basilika des Heiligen Franziskus", distance: "6 km" },
    { label: "Umbria Fiere (Bastia Umbra)", distance: "7 km" },
    { label: "Flughafen Perugia — Sant'Egidio", distance: "12 km" },
  ],
};

export function getVillaDistances(locale: Locale) {
  return VILLA_DISTANCES_BY_LOCALE[locale];
}

export const VILLA_DISTANCES = VILLA_DISTANCES_BY_LOCALE.it;

const VILLA_GALLERY: { src: string; alt: LocalizedAlt }[] = [
  { src: "/images/villa/villa esterna.webp", alt: { it: "Villa Relax vista dall'esterno, ad Assisi", en: "Villa Relax seen from outside, in Assisi", fr: "Villa Relax vue de l'extérieur, à Assise", de: "Villa Relax von außen, in Assisi" } },
  { src: "/images/villa/villa esterno.webp", alt: { it: "Esterno di Villa Relax nella campagna umbra", en: "Exterior of Villa Relax in the Umbrian countryside", fr: "Extérieur de Villa Relax dans la campagne ombrienne", de: "Außenansicht der Villa Relax in der umbrischen Landschaft" } },
  { src: "/images/villa/vista esterno villa dall alto.webp", alt: { it: "Villa Relax vista dall'alto", en: "Villa Relax seen from above", fr: "Villa Relax vue d'en haut", de: "Villa Relax von oben" } },
  { src: "/images/villa/vista esterno della villa.webp", alt: { it: "Vista d'insieme di Villa Relax", en: "Overall view of Villa Relax", fr: "Vue d'ensemble de Villa Relax", de: "Gesamtansicht der Villa Relax" } },
  { src: "/images/villa/villa vista scalinata.webp", alt: { it: "Scalinata d'ingresso di Villa Relax", en: "Entrance steps of Villa Relax", fr: "Escalier d'entrée de Villa Relax", de: "Eingangstreppe der Villa Relax" } },
  { src: "/images/villa/esterno villa di notte.webp", alt: { it: "Villa Relax di sera", en: "Villa Relax in the evening", fr: "Villa Relax le soir", de: "Villa Relax am Abend" } },
  { src: "/images/villa/esterno villa di notte entrata.webp", alt: { it: "Ingresso di Villa Relax di sera", en: "Entrance of Villa Relax in the evening", fr: "Entrée de Villa Relax le soir", de: "Eingang der Villa Relax am Abend" } },
  { src: "/images/villa/piscina esterna della villa.webp", alt: ALT_VILLA_POOL },
  { src: "/images/villa/piscina della villa esterno arredata.webp", alt: { it: "Bordo piscina arredato di Villa Relax", en: "Furnished poolside of Villa Relax", fr: "Bord de piscine aménagé de Villa Relax", de: "Möblierter Poolbereich der Villa Relax" } },
  { src: "/images/villa/foto vista giaridno.webp", alt: { it: "Giardino di Villa Relax", en: "Garden of Villa Relax", fr: "Jardin de Villa Relax", de: "Garten der Villa Relax" } },
  { src: "/images/villa/gazebo arredato villa esterno.webp", alt: { it: "Gazebo esterno arredato di Villa Relax", en: "Furnished outdoor gazebo of Villa Relax", fr: "Gazebo extérieur meublé de Villa Relax", de: "Möblierter Außenpavillon der Villa Relax" } },
  { src: "/images/villa/esterno con barbeque.webp", alt: { it: "Area barbecue di Villa Relax", en: "Barbecue area of Villa Relax", fr: "Espace barbecue de Villa Relax", de: "Grillbereich der Villa Relax" } },
  { src: "/images/villa/esterno giochi.webp", alt: { it: "Spazio giochi esterno di Villa Relax", en: "Outdoor play area of Villa Relax", fr: "Espace de jeux extérieur de Villa Relax", de: "Spielbereich im Freien der Villa Relax" } },
  { src: "/images/villa/sala da pranzo villa interno.webp", alt: ALT_VILLA_DINING },
];

export function getVillaGallery(locale: Locale): GalleryImage[] {
  return VILLA_GALLERY.map((photo) => ({ src: photo.src, alt: photo.alt[locale] }));
}

export const VILLA_WHATSAPP_NUMBER = "393934363917";
