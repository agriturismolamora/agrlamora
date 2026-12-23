import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { WashingMachineIcon, ParkingIcon } from "@/components/amenity-icons";
import { BookingModalButton } from "@/components/booking-modal-button";
import { CancellationLine } from "@/components/cancellation-line";
import { HubGlyph } from "@/components/hub-page-view";
import { StarRow } from "@/components/review-icons";
import { StructuredData } from "@/components/structured-data";
import { WatermarkedImage } from "@/components/watermarked-image";
import { getApartmentDetails } from "@/data/apartment-details";
import { APARTMENTS } from "@/data/apartments";
import { BOOKING_TEXT, TERMS_BOOKING_ANCHOR } from "@/data/booking-text";
import { IN_BREVE_TEXT, type InBreveFactIcon, type InBreveText } from "@/data/in-breve";
import { ALT_AERIAL_COUNTRYSIDE, ALT_POOL_DAY } from "@/data/photo-alts";
import { formatKm, getPlace, type PlaceKey } from "@/data/places";
import { getCancellation, getDeposit, getStayRules } from "@/data/stay-info";
import { getGoogleReviews, type GoogleReview } from "@/lib/google-reviews";
import { withLocale, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

const PATH = "/in-breve/";
/* Voto e recensione di Google: una richiesta al giorno, non a ogni visita. */
export const IN_BREVE_REVALIDATE = 86400;
const WHATSAPP_URL = "https://wa.me/393934363917";
const PLACES_SHOWN: PlaceKey[] = ["piazzaDelComune", "basilica", "roccaMaggiore", "spello", "perugia", "aeroporto"];

function getText(locale: Locale): InBreveText {
  const text = IN_BREVE_TEXT[locale];
  if (!text) throw new Error(`/in-breve/: testi mancanti per ${locale}`);
  return text;
}

/* Pagina da girare con un link, non da cercare: fuori dai motori di ricerca
   (noindex, follow), dalla sitemap e da llms.txt, con canonical su se stessa. */
export function getInBreveMetadata(locale: Locale): Metadata {
  const text = getText(locale);
  const locales = (Object.keys(IN_BREVE_TEXT) as Locale[]).filter((l) => IN_BREVE_TEXT[l]);
  return {
    ...pageMetadata({ locale, path: PATH, title: text.metaTitle, description: text.metaDescription, absoluteTitle: false, locales }),
    robots: { index: false, follow: true },
  };
}

/* Una recensione che si legge in poche righe: la più recente di Google con un
   testo di lunghezza media; se nessuna lo è, la più recente con un testo. */
function pickReview(reviews: GoogleReview[]): GoogleReview | undefined {
  const withText = reviews.filter((r) => r.text.trim().length > 40);
  return withText.find((r) => r.text.length >= 80 && r.text.length <= 420) ?? withText[0];
}

const LINE = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function FactIcon({ name }: { name: InBreveFactIcon }) {
  switch (name) {
    case "guests":
      return (
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...LINE}>
          <circle cx="9" cy="8.5" r="3" />
          <path d="M3.5 19c0-3 2.5-5.2 5.5-5.2s5.5 2.2 5.5 5.2M15.5 5.8a3 3 0 0 1 0 5.4M17.3 14.2c2 .7 3.2 2.5 3.2 4.8" />
        </svg>
      );
    case "clock":
      return (
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...LINE}>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 7.5V12l3 2" />
        </svg>
      );
    case "parking":
      return <ParkingIcon />;
    case "laundry":
      return <WashingMachineIcon size={22} />;
    default:
      return <HubGlyph name={name} />;
  }
}

const H2 = "font-display text-[clamp(28px,3.4vw,40px)] font-normal leading-[1.15] text-ink [text-wrap:balance]";
const TEXT_LINK = "inline-flex min-h-11 items-center text-[14px] text-raspberry underline decoration-raspberry/30 underline-offset-4 hover:decoration-raspberry";

function Section({ id, title, dim = false, children }: { id: string; title: string; dim?: boolean; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className={`${dim ? "bg-cream-dim" : "bg-cream"} py-14 sm:py-20`}>
      <div className="mx-auto max-w-[1200px] px-6 sm:px-10">
        <h2 id={id} className={H2}>
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}

/* Le due azioni della pagina. `data-actions`: su telefono la barra di
   prenotazione si ritira quando si vedono qui il pulsante e la riga della
   cancellazione (booking-bar.tsx). */
function Actions({ locale, whatsapp, center = false }: { locale: Locale; whatsapp: string; center?: boolean }) {
  return (
    <div data-actions className={center ? "flex flex-col items-center" : ""}>
      <div className={`flex w-full flex-col gap-3 sm:w-auto sm:flex-row ${center ? "sm:justify-center" : ""}`}>
        <BookingModalButton
          sheen="strong"
          className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-lg bg-gold px-7 font-sans text-[13px] font-semibold text-[#1f180e] transition-colors hover:bg-[#c9a24a]"
        >
          {BOOKING_TEXT[locale].check}
          <span aria-hidden="true">→</span>
        </BookingModalButton>
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[50px] items-center justify-center rounded-lg border border-cream/45 px-7 font-sans text-[13px] font-semibold text-cream transition-colors hover:border-cream"
        >
          {whatsapp}
        </a>
      </div>
      <CancellationLine locale={locale} tone="light" className="mt-3 text-[13px] leading-[1.4]" />
    </div>
  );
}

export async function InBrevePageView({ locale }: { locale: Locale }) {
  const text = getText(locale);
  const details = getApartmentDetails(locale);
  const google = await getGoogleReviews({ revalidate: IN_BREVE_REVALIDATE });
  const review = pickReview(google.reviews);
  const rules = getStayRules(locale);
  const rule = (id: string) => {
    const found = rules.find((r) => r.id === id);
    if (!found) throw new Error(`/in-breve/: manca la regola ${id}`);
    return found.value;
  };
  const facts = { beds: APARTMENTS.reduce((sum, apt) => sum + apt.beds, 0), checkIn: rule("check-in"), checkOut: rule("check-out") };
  const cancellation = getCancellation(locale);

  return (
    <>
      <StructuredData locale={locale} path={PATH} crumbName={text.label} />

      <section className="relative flex min-h-[100svh] items-end overflow-hidden bg-olive-950 md:min-h-[82svh]">
        <WatermarkedImage
          src="/images/home/foto dell agriturismo dall alto.webp"
          alt={ALT_AERIAL_COUNTRYSIDE[locale]}
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: "linear-gradient(180deg, rgba(20,24,16,.42) 0%, rgba(20,24,16,.30) 30%, rgba(20,24,16,.86) 100%)" }}
        />
        <div aria-hidden="true" className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(20,24,16,.62)_0%,rgba(20,24,16,.34)_45%,transparent_70%)] md:block" />
        <div className="relative z-[1] mx-auto w-full max-w-[1200px] px-6 pb-12 pt-28 text-cream sm:px-10 md:pb-28">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-cream/85">{text.label}</p>
          <h1 className="mt-4 max-w-[720px] font-display text-[clamp(38px,6vw,66px)] font-normal leading-[1.05] [text-wrap:balance]">
            {text.title[0]} <em className="block italic text-cream/90">{text.title[1]}</em>
          </h1>
          <p className="mt-5 max-w-[560px] text-[16px] leading-[1.65] text-cream/90">{text.intro}</p>
          {google.rating ? (
            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px]">
              <StarRow rating={google.rating} size={16} locale={locale} />
              <span>{text.googleRating(google.rating.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }), google.totalReviews)}</span>
            </div>
          ) : (
            <Link
              href={withLocale(locale, "/#section-reviews")}
              className="mt-3 inline-flex min-h-11 items-center text-[14px] text-cream underline decoration-cream/40 underline-offset-4 hover:decoration-cream"
            >
              {text.readReviews}
            </Link>
          )}
          <div className="mt-7">
            <Actions locale={locale} whatsapp={text.whatsapp} />
          </div>
        </div>
      </section>

      <Section id="in-breve-fatti" title={text.factsHeading}>
        <ul className="mt-8 grid gap-x-10 gap-y-7 sm:mt-10 sm:grid-cols-2 sm:gap-y-9 lg:grid-cols-4">
          {text.facts.map((fact) => (
            <li key={fact.title} className="flex gap-4 lg:block">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cream-dim text-olive-700">
                <FactIcon name={fact.icon} />
              </span>
              <div className="lg:mt-4">
                <h3 className="font-display text-[21px] font-medium leading-tight text-ink">{fact.title}</h3>
                <p className="mt-1.5 text-[14.5px] leading-[1.65] text-ink-soft">{fact.body(facts)}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="in-breve-appartamenti" title={text.apartmentsHeading} dim>
        <ul className="mt-8 divide-y divide-ink/10 border-y border-ink/10 lg:mt-10 lg:grid lg:grid-cols-5 lg:gap-x-6 lg:divide-y-0 lg:border-y-0">
          {APARTMENTS.map((apt) => (
            <li key={apt.slug}>
              <Link href={withLocale(locale, apt.href)} className="group flex gap-4 py-5 lg:block lg:py-0">
                <span className="relative block h-[116px] w-[104px] shrink-0 overflow-hidden rounded-[3px] lg:aspect-[4/5] lg:h-auto lg:w-full">
                  <WatermarkedImage
                    src={apt.image}
                    alt={apt.alt[locale]}
                    fill
                    sizes="(max-width: 1023px) 104px, 210px"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                  />
                </span>
                <span className="block min-w-0 lg:mt-4">
                  <strong className="block font-display text-[24px] font-normal leading-tight text-ink">{apt.name}</strong>
                  <span className="mt-1 block text-[13.5px] font-semibold text-ink">
                    {text.guests(apt.maxGuests)} · {apt.sqm} m²
                    {apt.petFriendly && <span className="block font-normal text-olive-700">{text.petFriendly}</span>}
                  </span>
                  <span className="mt-1.5 block text-[14px] leading-[1.55] text-ink-soft">{text.apartmentNotes[apt.slug] ?? details[apt.slug].distinctiveFeature}</span>
                  <span className="mt-2 inline-block text-[14px] text-raspberry underline decoration-raspberry/30 underline-offset-4 group-hover:decoration-raspberry">
                    {text.apartmentLink(apt.name)}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="in-breve-piscina" title={text.pool.heading}>
        <div className="mt-8 grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="relative aspect-[3/2] overflow-hidden rounded-[3px]">
            <WatermarkedImage
              src="/images/piscina/foto piscina di giorno.webp"
              alt={ALT_POOL_DAY[locale]}
              fill
              sizes="(max-width: 1023px) 92vw, 540px"
              className="object-cover"
            />
          </div>
          <div>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
              {text.pool.facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="text-[13px] text-ink-soft">{fact.label}</dt>{" "}
                  <dd className="mt-0.5 font-display text-[21px] leading-tight text-ink">{fact.value}</dd>{" "}
                </div>
              ))}
            </dl>
            <p className="mt-6 max-w-[520px] text-[15px] leading-[1.7] text-ink-soft">{text.pool.body}</p>
            <Link href={withLocale(locale, "/piscina/")} className={`mt-2 ${TEXT_LINK}`}>
              {text.pool.link}
            </Link>
          </div>
        </div>
      </Section>

      <Section id="in-breve-distanze" title={text.distances.heading} dim>
        <ul className="mt-8 border-t border-ink/10 md:grid md:grid-cols-2 md:gap-x-14">
          {PLACES_SHOWN.map((key) => {
            const place = getPlace(key);
            return (
              <li key={key} className="flex items-baseline justify-between gap-4 border-b border-ink/10 py-4">
                <span className="font-display text-[20px] leading-tight text-ink">{place.name[locale]}</span>
                <span className="shrink-0 text-[14px] lining-nums tabular-nums text-ink-soft">
                  <strong className="font-semibold text-ink">
                    {place.minutes} {text.distances.byCar}
                  </strong>{" "}
                  · {formatKm(place, locale)} km
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-5 max-w-[620px] text-[13px] leading-[1.6] text-ink-soft">{text.distances.note}</p>
        <Link href={withLocale(locale, "/territorio/")} className={`mt-1 ${TEXT_LINK}`}>
          {text.distances.link}
        </Link>
      </Section>

      <Section id="in-breve-cancellazione" title={text.cancellation.heading}>
        <div className="mt-6 max-w-[680px] space-y-3 text-[15.5px] leading-[1.7] text-ink-soft">
          {cancellation ? (
            <p>{cancellation.full}</p>
          ) : (
            <p>
              <strong className="font-semibold text-ink">{BOOKING_TEXT[locale].cancellation}.</strong> {text.cancellation.exception}{" "}
              {text.cancellation.conditions}
            </p>
          )}
          <p>{getDeposit(locale).sentence}</p>
        </div>
        <Link href={`${withLocale(locale, "/termini-e-condizioni/")}#${TERMS_BOOKING_ANCHOR}`} className={`mt-2 ${TEXT_LINK}`}>
          {text.cancellation.link}
        </Link>
      </Section>

      {/* Solo una recensione vera letta da Google: senza, niente sezione. */}
      {review && (
        <Section id="in-breve-recensione" title={text.review.heading} dim>
          <figure className="mt-7 max-w-[820px]">
            <StarRow rating={review.rating} size={16} locale={locale} />
            <blockquote className="mt-4 font-display text-[clamp(20px,2.2vw,26px)] italic leading-[1.45] text-ink">
              <p>{review.text.replace(/\s+/g, " ").trim()}</p>
            </blockquote>
            <figcaption className="mt-4 text-[14px] text-ink-soft">
              {review.authorName} · {text.review.source} · {review.relativeTime}
            </figcaption>
          </figure>
          <Link href={withLocale(locale, "/#section-reviews")} className={`mt-3 ${TEXT_LINK}`}>
            {text.review.link}
          </Link>
        </Section>
      )}

      <section aria-labelledby="in-breve-chiusura" className="bg-[#1f180e] py-16 text-center sm:py-20">
        <div className="mx-auto max-w-[620px] px-6 sm:px-10">
          <h2 id="in-breve-chiusura" className="font-display text-[clamp(30px,4vw,44px)] font-normal leading-[1.15] text-cream">
            {text.closing.heading}
          </h2>
          <p className="mx-auto mt-4 max-w-[460px] text-[15.5px] leading-[1.7] text-cream/80">{text.closing.body}</p>
          <p className="mx-auto mb-7 mt-3 max-w-[460px] text-[15.5px] leading-[1.7] text-cream">{text.closing.discount}</p>
          <Actions locale={locale} whatsapp={text.whatsapp} center />
        </div>
      </section>
    </>
  );
}
