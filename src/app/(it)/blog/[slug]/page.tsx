import type { Metadata } from "next";
import { BlogArticlePageView, blogArticleStaticParams, blogArticleMetadata } from "@/components/blog-article-page-view";

/* Offerte a tempo (src/data/promo.ts): la pagina si rigenera da sola, così
   la scadenza vale anche per HTML, metadata e JSON-LD. */
export const revalidate = 86400;

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return blogArticleStaticParams();
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  return blogArticleMetadata("it", params);
}

export default function BlogArticlePage({ params }: { params: Promise<Params> }) {
  return <BlogArticlePageView locale="it" params={params} />;
}
