import type { Metadata } from "next";
import { InBrevePageView, getInBreveMetadata } from "@/components/in-breve-page-view";

/* Voto e recensione di Google rinnovati una volta al giorno (24 ore, lo
   stesso valore di IN_BREVE_REVALIDATE: qui va scritto come numero, Next lo
   legge senza eseguire il codice). */
export const revalidate = 86400;

export const metadata: Metadata = getInBreveMetadata("it");

export default function InBrevePage() {
  return <InBrevePageView locale="it" />;
}
