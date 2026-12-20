/* Villa Relax di Assisi: villa della stessa famiglia, con un suo sito
   ufficiale (villaassisi.it, solo in italiano). Su questo sito resta una
   pagina vetrina, /villa-relax-assisi/, che rimanda lì in tutte le lingue:
   niente indirizzo, prezzi, orari, moduli o motore di prenotazione della
   villa. Il vecchio logo con la casa disegnata non si usa più. */
export const VILLA_SITE_URL = "https://www.villaassisi.it/";
export const VILLA_AVAILABILITY_URL = "https://www.villaassisi.it/prenota/";
export const VILLA_SITE_LABEL = "villaassisi.it";

/* Le stesse foto del sito della villa (copiate da lì, non collegate), con
   i loro testi alternativi. Alt solo in italiano, uguali in tutte le
   lingue, per scelta del titolare (dicembre 2026). Una foto sostituita
   prende un nome di file nuovo. */
export type VillaPhoto = { src: string; alt: string; width: number; height: number };
export const VILLA_PHOTO_HERO: VillaPhoto = {
  src: "/images/villa/villa-facciata-con-palma-f8c556c0df.webp",
  alt: "La facciata di Villa Relax in pietra e mattoni, con il portico, la loggia al primo piano e una palma sul prato.",
  width: 1536,
  height: 1024,
};
export const VILLA_PHOTOS: VillaPhoto[] = [
  {
    src: "/images/villa/villa-in-pietra-con-pino-94b80de90e.webp",
    alt: "Il fianco in pietra della villa visto dal prato, sotto i rami di un pino, con le colline sullo sfondo.",
    width: 2000,
    height: 1500,
  },
  {
    src: "/images/villa/piscina-con-lettini-neri-4adb656eaf.webp",
    alt: "La piscina della villa con i lettini scuri in fila lungo la siepe e un oleandro in fiore.",
    width: 1440,
    height: 1080,
  },
  {
    src: "/images/villa/sala-da-pranzo-e-cucina-5ddb3c4a33.webp",
    alt: "La sala da pranzo della villa con la tavola apparecchiata, il lampadario in ferro battuto, la scala, la cucina sullo sfondo e il camino.",
    width: 1600,
    height: 974,
  },
];
