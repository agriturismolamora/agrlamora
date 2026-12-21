import type { Metadata } from "next";
import { InBrevePageView, getInBreveMetadata } from "@/components/in-breve-page-view";

/* Recensioni Google aggiornate ogni ora, come in home. */
export const revalidate = 3600;

export const metadata: Metadata = getInBreveMetadata("it");

export default function InBrevePage() {
  return <InBrevePageView locale="it" />;
}
