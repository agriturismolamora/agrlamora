import type { Metadata } from "next";
import { TerritorioPageView, getTerritorioMetadata } from "@/components/territorio-page-view";

/* Offerte a tempo (src/data/promo.ts): la pagina si rigenera da sola, così
   la scadenza vale anche per HTML, metadata e JSON-LD. */
export const revalidate = 86400;

export const metadata: Metadata = getTerritorioMetadata("en");

export default function TerritorioPage() {
  return <TerritorioPageView locale="en" />;
}
