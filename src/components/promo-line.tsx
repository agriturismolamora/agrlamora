"use client";

import type { ReactNode } from "react";
import { PROMOS, getPromoStatus, type PromoId } from "@/data/promo";
import { usePromoNow } from "@/hooks/use-promo-now";
import type { Locale } from "@/lib/i18n";

/* Testo che esiste solo per una promo a tempo (righe di "In breve" e del
   box "Dormi a La Mora" nell'articolo, card di /offerte/): finché la promo
   non è conclusa mostra il testo dato, dopo la scadenza "Offerta conclusa"
   (o `ended`, se passato), già nell'HTML del server (usePromoNow). */
export function PromoLine({ promoId, locale, ended, children }: { promoId: PromoId; locale: Locale; ended?: ReactNode; children?: ReactNode }) {
  const now = usePromoNow();
  const promo = PROMOS[promoId];
  if (getPromoStatus(promo, now) === "expired") return <>{ended ?? promo.text[locale].ended}</>;
  return <>{children}</>;
}
