import type { Metadata } from "next";
import { HubPageView, getHubMetadata } from "@/components/hub-page-view";

/* Offerte a tempo (src/data/promo.ts): la pagina si rigenera da sola, così
   la scadenza vale anche per HTML, metadata e JSON-LD. */
export const revalidate = 86400;

export const metadata: Metadata = getHubMetadata("family", "fr");

export default function VacanzaInFamigliaPage() {
  return <HubPageView id="family" locale="fr" />;
}
