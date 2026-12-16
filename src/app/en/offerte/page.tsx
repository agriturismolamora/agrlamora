import type { Metadata } from "next";
import { OffertePageView, getOfferteMetadata } from "@/components/offerte-page-view";

/* Offerte a tempo (src/data/promo.ts): la pagina si rigenera da sola, così
   la scadenza vale anche per HTML, metadata e JSON-LD. */
export const revalidate = 3600;

export const metadata: Metadata = getOfferteMetadata("en");

export default function OffertePage() {
  return <OffertePageView locale="en" />;
}
