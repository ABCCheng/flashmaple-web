import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AboutContent } from "@/features/about/AboutContent";
import { getDocumentCopy, publicDocuments } from "@/features/about/public-documents";
import { PublicArticle } from "@/features/home/components/PublicArticle";
import { dictionaries, homePath, isLocale, locales } from "@/lib/i18n";
import { buildSiteTitle, publicAlternates } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";

type DocumentParams = { locale: string; document: string };
type DocumentProps = { params: Promise<DocumentParams> };

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => publicDocuments.map((document) => ({ locale, document })));
}

function getPublicDocument({ locale, document: slug }: DocumentParams) {
  const document = publicDocuments.find((name) => name === slug);
  if (!isLocale(locale) || !document) notFound();
  return { locale, document, page: getDocumentCopy(dictionaries[locale], document) };
}

export async function generateMetadata({ params }: DocumentProps): Promise<Metadata> {
  const { locale, document, page } = getPublicDocument(await params);
  const languages = publicAlternates(`/${document}`);
  const canonical = languages[locale];
  const title = buildSiteTitle(page.title);
  const description = page.s1Body;
  const images = [{ url: "/og.png", width: 1200, height: 630, alt: SITE_NAME }];

  return {
    title,
    description,
    alternates: { canonical, languages },
    openGraph: { type: "website", url: canonical, siteName: SITE_NAME, locale, title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function PublicDocumentPage({ params }: DocumentProps) {
  const { locale, page } = getPublicDocument(await params);
  return (
    <PublicArticle locale={locale} title={page.title}>
      <AboutContent page={page} homeHref={homePath("/", locale)} />
    </PublicArticle>
  );
}
