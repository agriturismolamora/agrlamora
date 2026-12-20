"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { StickyBookingCta } from "@/components/sticky-booking-cta";
import { useApartmentsSectionActive } from "@/hooks/use-apartments-active";
import type { Locale } from "@/lib/i18n";
import { splitLocaleFromPath } from "@/lib/i18n";
import { t } from "@/lib/dictionary";
import { openRoomsWidget } from "@/lib/rrp-widget";

/* Barra di prenotazione persistente di Agriturismo La Mora (tutte le
   pagine tranne Villa Relax, cofanetti e Smartbox). Solo "PRENOTA ORA" +
   WhatsApp, desktop e mobile (richiesta esplicita del titolare: niente più
   campi Entrata/Uscita/Ospiti né bottom sheet mobile). Il CTA apre il
   modale di bed-and-breakfast.it, il motore di prenotazione reale del
   sito, dove date e ospiti si scelgono direttamente. */
/* Pagine senza prenotazione diretta di un soggiorno (voucher regalo /
   redirect esterno; Villa Relax si prenota sul suo sito, villaassisi.it):
   niente barra qui sotto né "Prenota" nell'header. */
export const NO_DIRECT_BOOKING_PATHS = ["/offerte/cofanetti-regalo", "/offerte/smartbox", "/villa-relax-assisi"];

export function BookingBar({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const inApartments = useApartmentsSectionActive();

  // Handoff dal concierge chat ("vai alla prenotazione"): apre direttamente
  // il modale di prenotazione, ora che la barra non ha più campi propri.
  useEffect(() => {
    function onOpenRequest() {
      openRoomsWidget();
    }
    window.addEventListener("la-mora:open-booking", onOpenRequest);
    return () => window.removeEventListener("la-mora:open-booking", onOpenRequest);
  }, []);

  // Niente barra dove non si prenota un soggiorno diretto di La Mora.
  const { path: barePath } = splitLocaleFromPath(pathname ?? "/");
  if (NO_DIRECT_BOOKING_PATHS.some((p) => barePath.startsWith(p))) return null;

  return (
    <StickyBookingCta
      label={t("booking", "prenotaOra", locale)}
      whatsappLabel={t("booking", "whatsappAgriturismo", locale)}
      night={inApartments}
    />
  );
}
