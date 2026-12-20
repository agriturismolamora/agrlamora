import Image from "next/image";
import { WatermarkedImage } from "@/components/watermarked-image";
import { Reveal } from "@/components/scroll-reveal";
import { NewsletterSection } from "@/components/newsletter-section";
import { CertificationsMarquee } from "@/components/certifications-marquee";
import { VILLA_AVAILABILITY_URL, VILLA_LOGO_ALT, VILLA_LOGO_WHITE, VILLA_SITE_URL } from "@/data/villa";
import type { Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { StructuredData } from "@/components/structured-data";
import { villaNode } from "@/lib/structured-data";
import { ALT_VILLA_COUNTRYSIDE, ALT_VILLA_DINING, ALT_VILLA_EXTERIOR_CLASSIC, ALT_VILLA_POOL } from "@/data/photo-alts";

/* Pagina vetrina: Villa Relax ha il suo sito ufficiale (villaassisi.it),
   dove stanno foto, camere, condizioni e disponibilità. Qui restano la
   foto grande, un testo breve, tre fatti e i due pulsanti verso quel sito.
   Testi e traduzioni forniti dal titolare (dicembre 2026): non ampliarli e
   non aggiungere prezzi, indirizzo, recensioni o moduli. Il sito della
   villa è solo in italiano: i pulsanti puntano agli stessi indirizzi in
   tutte le lingue. */
const METADATA_TEXT: Record<Locale, { title: string; description: string }> = {
  it: {
    title: "Villa Relax di Assisi, la villa della famiglia",
    description: "La villa della famiglia di La Mora: 16 ospiti, 6 camere con bagno, piscina privata. Foto e disponibilità sul sito ufficiale villaassisi.it.",
  },
  en: {
    title: "Villa Relax di Assisi, our family's villa",
    description: "The La Mora family's villa: 16 guests, 6 bedrooms with a bathroom, private pool. Photos and availability on the official website villaassisi.it.",
  },
  fr: {
    title: "Villa Relax di Assisi, la villa de notre famille",
    description: "La villa de la famille de La Mora : 16 personnes, 6 chambres avec salle de bain, piscine privée. Photos et disponibilités sur le site officiel villaassisi.it.",
  },
  de: {
    title: "Villa Relax di Assisi, die Villa unserer Familie",
    description: "Die Villa der Familie von La Mora: 16 Gäste, 6 Schlafzimmer mit Bad, privater Pool. Fotos und Verfügbarkeit auf der offiziellen Website villaassisi.it.",
  },
};

export function getVillaRelaxMetadata(locale: Locale) {
  const m = METADATA_TEXT[locale];
  return pageMetadata({
    locale,
    path: "/villa-relax-assisi/",
    title: m.title,
    description: m.description,
    image: { src: "/images/villa/villa esterna.webp", alt: m.title, width: 2000, height: 1500 },
  });
}

const TEXT: Record<Locale, { title: string; body: string; facts: string[]; primaryCta: string; secondaryCta: string }> = {
  it: {
    title: "Villa Relax di Assisi, la villa della nostra famiglia.",
    body: "Quando il gruppo è grande, c'è la villa. Villa Relax è la casa indipendente della famiglia di La Mora, nella campagna di Rivotorto di Assisi: sei camere, ognuna con il suo bagno, fino a sedici ospiti, piscina privata e giardino tutto per voi. Foto, camere, condizioni e disponibilità sono sul sito ufficiale della villa.",
    facts: ["Fino a 16 ospiti in 6 camere, ognuna con bagno", "Piscina privata dal 15 maggio al 30 settembre", "Villa intera, oppure due appartamenti da ottobre a metà maggio"],
    primaryCta: "Scopri la villa sul sito ufficiale",
    secondaryCta: "Verifica la disponibilità",
  },
  en: {
    title: "Villa Relax di Assisi, our family's villa.",
    body: "When your group is large, there is the villa. Villa Relax is the La Mora family's independent house in the countryside of Rivotorto di Assisi: six bedrooms, each with its own bathroom, up to sixteen guests, a private pool and a garden all to yourselves. Photos, rooms, terms and availability are on the villa's official website.",
    facts: ["Up to 16 guests in 6 bedrooms, each with a bathroom", "Private pool from 15 May to 30 September", "Whole villa, or two apartments from October to mid-May"],
    primaryCta: "Discover the villa on its official website",
    secondaryCta: "Check availability",
  },
  fr: {
    title: "Villa Relax di Assisi, la villa de notre famille.",
    body: "Quand le groupe est grand, il y a la villa. Villa Relax est la maison indépendante de la famille de La Mora, dans la campagne de Rivotorto di Assisi : six chambres, chacune avec sa salle de bain, jusqu'à seize personnes, une piscine privée et un jardin rien que pour vous. Photos, chambres, conditions et disponibilités sont sur le site officiel de la villa.",
    facts: ["Jusqu'à 16 personnes dans 6 chambres, chacune avec salle de bain", "Piscine privée du 15 mai au 30 septembre", "Villa entière, ou deux appartements d'octobre à mi-mai"],
    primaryCta: "Découvrir la villa sur son site officiel",
    secondaryCta: "Vérifier les disponibilités",
  },
  de: {
    title: "Villa Relax di Assisi, die Villa unserer Familie.",
    body: "Wenn die Gruppe groß ist, gibt es die Villa. Villa Relax ist das freistehende Haus der Familie von La Mora, in der Landschaft von Rivotorto di Assisi: sechs Schlafzimmer, jedes mit eigenem Bad, bis zu sechzehn Gäste, ein privater Pool und ein Garten ganz für Sie allein. Fotos, Zimmer, Bedingungen und Verfügbarkeit finden Sie auf der offiziellen Website der Villa.",
    facts: ["Bis zu 16 Gäste in 6 Schlafzimmern, jedes mit Bad", "Privater Pool vom 15. Mai bis 30. September", "Ganze Villa oder zwei Wohnungen von Oktober bis Mitte Mai"],
    primaryCta: "Die Villa auf der offiziellen Website entdecken",
    secondaryCta: "Verfügbarkeit prüfen",
  },
};

/* Le uniche tre foto oltre a quella grande: esterno, piscina, sala da pranzo. */
const PHOTOS = [
  { src: "/images/villa/villa esterno.webp", alt: ALT_VILLA_EXTERIOR_CLASSIC },
  { src: "/images/villa/piscina esterna della villa.webp", alt: ALT_VILLA_POOL },
  { src: "/images/villa/sala da pranzo villa interno.webp", alt: ALT_VILLA_DINING },
];

export function VillaRelaxPageView({ locale }: { locale: Locale }) {
  const text = TEXT[locale];

  return (
    <>
      <StructuredData locale={locale} path="/villa-relax-assisi/" nodes={[villaNode()]} />

      {/* Altezza minima, non fissa, e spazio in alto per l'header: sugli
          schermi bassi logo e titolo non finiscono sotto l'header, è la
          hero ad allungarsi. */}
      <section className="relative flex min-h-[max(72vh,520px)] items-end overflow-hidden">
        <WatermarkedImage
          mark="villa"
          src="/images/villa/vista esterno della villa.webp"
          alt={ALT_VILLA_COUNTRYSIDE[locale]}
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: "linear-gradient(180deg, rgba(20,14,7,.08) 0%, rgba(20,14,7,.4) 55%, rgba(20,14,7,.82) 100%)" }}
        />
        <div className="relative z-[1] mx-auto w-full max-w-[960px] px-6 pb-14 pt-28 text-center sm:px-10 sm:pb-16 sm:pt-32">
          <Reveal>
            {/* Logo Villa Relax (scritte bianche) sopra il titolo. Dietro,
                una velatura radiale scura (non un filtro CSS): la scritta ad
                arco resta leggibile anche sulla pietra chiara della facciata. */}
            <span className="relative mx-auto mb-7 block w-[132px] sm:w-[168px]">
              <span
                aria-hidden="true"
                className="absolute -inset-x-[40%] -inset-y-[28%] rounded-full bg-[radial-gradient(closest-side,rgba(20,14,7,0.5),rgba(20,14,7,0))]"
              />
              <Image
                src={VILLA_LOGO_WHITE.src}
                alt={VILLA_LOGO_ALT}
                width={168}
                height={138}
                unoptimized
                loading="eager"
                className="relative h-auto w-full"
              />
            </span>
            <h1 className="font-display text-[clamp(34px,6vw,60px)] font-normal leading-[1.1] text-cream [text-wrap:balance]">{text.title}</h1>
          </Reveal>
        </div>
      </section>

      <section className="bg-cream py-16 sm:py-24">
        <div className="mx-auto max-w-[1140px] px-6 sm:px-10">
          <Reveal>
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
              <p className="max-w-[600px] text-[16px] leading-[1.85] text-ink-soft sm:text-[17px]">{text.body}</p>
              <div>
                <ul className="space-y-4 border-t border-ink/10 pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
                  {text.facts.map((fact) => (
                    <li key={fact} className="flex items-start gap-3 font-display text-[19px] leading-[1.35] text-ink">
                      <span aria-hidden="true" className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                      {fact}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>

          {/* Link esterni al sito della villa: non sono pulsanti di
              prenotazione del motore di La Mora, quindi niente
              BookingModalButton né riflesso .booking-sheen. */}
          <Reveal delay={80}>
            <div className="mt-10 flex flex-col gap-3 sm:mt-12 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href={VILLA_SITE_URL}
                target="_blank"
                rel="noopener"
                className="group inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-lg bg-raspberry px-7 text-center font-sans text-[13px] font-semibold text-cream transition-[background-color,transform] duration-150 ease-out hover:bg-[#8a3844] active:scale-[0.98] motion-reduce:active:scale-100"
              >
                {text.primaryCta}
                <span aria-hidden="true" className="inline-block transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none">
                  →
                </span>
              </a>
              <a
                href={VILLA_AVAILABILITY_URL}
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-[52px] items-center justify-center rounded-lg border border-ink/25 px-7 text-center font-sans text-[13px] font-semibold text-ink transition-colors duration-150 hover:border-raspberry hover:text-raspberry"
              >
                {text.secondaryCta}
              </a>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="mt-14 grid grid-cols-1 gap-4 sm:mt-20 sm:grid-cols-3 sm:gap-5">
              {PHOTOS.map((photo) => (
                <div key={photo.src} className="relative aspect-[4/3] overflow-hidden rounded-[3px] sm:aspect-[4/5] lg:aspect-[4/3]">
                  <WatermarkedImage
                    mark="villa"
                    src={photo.src}
                    alt={photo.alt[locale]}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1200px) 33vw, 350px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <NewsletterSection locale={locale} />
      <CertificationsMarquee locale={locale} />
    </>
  );
}
