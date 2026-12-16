import type { Metadata } from "next";
import { BlogIndexPageView, getBlogIndexMetadata } from "@/components/blog-index-page-view";

/* Offerte a tempo (src/data/promo.ts): la pagina si rigenera da sola, così
   la scadenza vale anche per HTML, metadata e JSON-LD. */
export const revalidate = 86400;

export const metadata: Metadata = getBlogIndexMetadata("de");

export default function BlogIndexPage() {
  return <BlogIndexPageView locale="de" />;
}
