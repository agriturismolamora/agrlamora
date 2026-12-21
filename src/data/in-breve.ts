import type { Locale } from "@/lib/i18n";

/* Testi di /in-breve/ «La Mora in breve»: la pagina corta da girare a chi
   decide con il gruppo o la famiglia. SOLO fatti già pubblicati altrove sul
   sito (schede, piscina, colazione, hub animali e famiglia, chat): se
   cambiano lì, aggiornarli anche qui. Orari, posti, distanze, caparra e
   cancellazione NON sono scritti qui: la vista li prende dai loro dati.

   Per ora solo in italiano. Per aggiungere una lingua: testi del titolare qui
   sotto, la pagina in src/app/<lingua>/in-breve/ e /in-breve/ via da
   ITALIAN_ONLY_PATHS (src/lib/i18n.ts). */
export type InBreveFactIcon = "guests" | "kitchen" | "clock" | "paw" | "slide" | "cup" | "parking" | "laundry";

export type InBreveText = {
  metaTitle: string;
  metaDescription: string;
  label: string;
  /* Titolo su due toni: la seconda parte è in corsivo. */
  title: [string, string];
  intro: string;
  googleRating: (rating: string, total: number | null) => string;
  /* Al posto del voto Google quando non è disponibile (già in home, "Riconoscimenti"). */
  tripadvisor: string;
  whatsapp: string;
  factsHeading: string;
  facts: { icon: InBreveFactIcon; title: string; body: (d: { beds: number; checkIn: string; checkOut: string }) => string }[];
  apartmentsHeading: string;
  guests: (n: number) => string;
  petFriendly: string;
  apartmentLink: (name: string) => string;
  pool: { heading: string; body: string; facts: { label: string; value: string }[]; link: string };
  distances: { heading: string; byCar: string; note: string; link: string };
  cancellation: { heading: string; exception: string; conditions: string; discount: string; link: string };
  review: { heading: string; source: string; link: string };
  closing: { heading: string; body: string };
};

export const IN_BREVE_TEXT: Partial<Record<Locale, InBreveText>> = {
  it: {
    metaTitle: "La Mora in breve",
    metaDescription:
      "Agriturismo La Mora in una pagina: i cinque appartamenti, la piscina, le distanze da Assisi, la cancellazione e come prenotare.",
    label: "La Mora in breve",
    title: ["Cinque appartamenti", "nella campagna di Assisi"],
    intro:
      "Ogni appartamento ha la sua cucina e il suo ingresso. Fuori ci sono la piscina, il parco giochi e un campo da calcetto in erba; Piazza del Comune è a 14 minuti d'auto.",
    googleRating: (rating, total) => `${rating} su 5 su Google${total ? `, ${total} recensioni` : ""}`,
    tripadvisor: "N. 1 su TripAdvisor tra 38 agriturismi ad Assisi",
    whatsapp: "Scrivici su WhatsApp",
    factsHeading: "Le cose da sapere",
    facts: [
      { icon: "guests", title: "Da 4 a 8 ospiti", body: ({ beds }) => `Cinque appartamenti indipendenti, ${beds} posti letto in tutto.` },
      { icon: "kitchen", title: "In ogni appartamento", body: () => "Cucina attrezzata, aria condizionata, Wi-Fi gratuito, TV, biancheria da letto e da bagno." },
      { icon: "clock", title: "Arrivo e partenza", body: ({ checkIn, checkOut }) => `Check-in ${checkIn.toLowerCase()}, check-out ${checkOut.toLowerCase()}.` },
      { icon: "paw", title: "Animali", body: () => "Benvenuti in Gemelli e Sagittario, 25 € a soggiorno. Negli altri tre solo piccola taglia, previo accordo, allo stesso costo." },
      { icon: "slide", title: "Bambini", body: () => "Parco giochi con altalene e scivoli. Culla su richiesta, 15 € a soggiorno." },
      { icon: "cup", title: "Colazione bio", body: () => "Dalle 8:00 alle 9:30, dolce a 5 € a persona al giorno. Il salato su richiesta, +10 €." },
      { icon: "parking", title: "Auto", body: () => "Parcheggio gratuito nella struttura e colonnina di ricarica da 22 kW: segnalala quando prenoti." },
      { icon: "laundry", title: "In comune", body: () => "Barbecue e lavatrice, a disposizione degli ospiti." },
    ],
    apartmentsHeading: "I cinque appartamenti",
    guests: (n) => `Fino a ${n} ospiti`,
    petFriendly: "Pet friendly",
    apartmentLink: (name) => `Vedi ${name}`,
    pool: {
      heading: "La piscina",
      body: "È a pochi passi dagli appartamenti, con le sedie all'ombra intorno. Nelle ore più calde si aziona una fontana idromassaggio.",
      facts: [
        { label: "Dimensioni", value: "6 × 12 metri" },
        { label: "Apertura", value: "1 maggio – 28 settembre" },
        { label: "Orario", value: "9:00 – 19:00" },
        { label: "Accesso", value: "Riservato agli ospiti" },
      ],
      link: "Tutto sulla piscina",
    },
    distances: {
      heading: "Quanto ci vuole in auto",
      byCar: "min",
      note: "Percorsi da Via Fonte Citerna 7, calcolati con Google Maps a settembre 2026. I tempi variano con il traffico.",
      link: "Cosa vedere nei dintorni",
    },
    cancellation: {
      heading: "Se devi cancellare",
      exception: "Fa eccezione la tariffa non rimborsabile, che costa il 5% in meno.",
      conditions: "Valgono le condizioni indicate nel motore di prenotazione quando prenoti.",
      discount: "Da 7 notti, prenotando direttamente con noi, c'è uno sconto del 10%.",
      link: "Leggi le condizioni",
    },
    review: { heading: "Chi c'è già stato", source: "Google", link: "Leggi le altre recensioni" },
    closing: {
      heading: "Hai già le date?",
      body: "Guarda quali appartamenti sono liberi, oppure scrivici quando vorresti venire e in quanti siete.",
    },
  },
};
