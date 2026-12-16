import type { Metadata } from "next";
import { OfferteInCorsoPageView, getOfferteInCorsoMetadata } from "@/components/offerte-in-corso-page-view";

/* Offerte a tempo (src/data/promo.ts): la pagina si rigenera da sola, così
   la scadenza vale anche per HTML, metadata e JSON-LD. */
export const revalidate = 3600;

export const metadata: Metadata = getOfferteInCorsoMetadata("it");

export default function OfferteInCorsoPage() {
  return <OfferteInCorsoPageView locale="it" />;
}
