import { Reveal } from "@/components/scroll-reveal";
import { AvailabilityForm } from "@/components/availability-form";
import { StayRules } from "@/components/stay-rules";
import type { Locale } from "@/lib/i18n";

const TEXT: Record<Locale, { heading: string; body: string }> = {
  it: {
    heading: "Controlla prezzi e disponibilità per le tue date",
    body: "Scegli arrivo e partenza: si apre il calendario di prenotazione, dove vedi quali appartamenti sono liberi e quanto costano. Se le date non le hai ancora, aprilo lo stesso e guarda i giorni disponibili.",
  },
  en: {
    heading: "Check prices and availability for your dates",
    body: "Choose your arrival and departure: the booking calendar opens and shows which apartments are free and what they cost. No dates yet? Open it anyway and see which days are available.",
  },
  fr: {
    heading: "Consultez les prix et les disponibilités pour vos dates",
    body: "Choisissez l'arrivée et le départ : le calendrier de réservation s'ouvre et indique les appartements libres et leur prix. Pas encore de dates ? Ouvrez-le quand même pour voir les jours disponibles.",
  },
  de: {
    heading: "Preise und Verfügbarkeit für Ihre Daten prüfen",
    body: "Wählen Sie An- und Abreise: Der Buchungskalender öffnet sich und zeigt, welche Apartments frei sind und was sie kosten. Noch keine festen Daten? Öffnen Sie ihn trotzdem und sehen Sie, welche Tage frei sind.",
  },
};

/* Riquadro della home che apre il motore di prenotazione con le date già
   scelte, al posto del confronto prezzi con le altre piattaforme (tolto su
   richiesta del titolare, dicembre 2026). Nessun prezzo e nessuno sconto
   scritti qui: li mostra il motore. */
export function AvailabilitySection({ locale }: { locale: Locale }) {
  const text = TEXT[locale];
  return (
    <section id="section-availability" aria-labelledby="availability-heading" data-snap-exempt="true" className="scroll-mt-24 bg-cream py-16 sm:py-20">
      <div className="mx-auto grid max-w-[1140px] grid-cols-1 gap-10 px-6 sm:px-10 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-16">
        <Reveal>
          <h2 id="availability-heading" className="max-w-[460px] font-display text-[clamp(28px,3.2vw,40px)] font-normal leading-[1.15] text-ink [text-wrap:balance]">
            {text.heading}
          </h2>
          <p className="mt-5 max-w-[460px] text-[15px] leading-[1.8] text-ink-soft">{text.body}</p>
        </Reveal>
        <Reveal delay={80}>
          {/* data-booking-box: da computer la barra di prenotazione compare
              quando questo riquadro esce dallo schermo, e viceversa. */}
          <div data-booking-box className="rounded-[6px] border border-ink/10 bg-cream-dim px-5 py-6 data-[away]:opacity-0 sm:px-8 sm:py-8">
            <AvailabilityForm locale={locale} />
            <StayRules locale={locale} className="mt-6 grid grid-cols-2 gap-x-4 border-t border-ink/10 pt-5" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
