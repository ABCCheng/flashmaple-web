import type { Metadata } from "next";

import { defaultLocale, dictionaries, homePath, locales, type Locale } from "@/lib/i18n";
import { PUBLIC_SITE_URL, SITE_NAME } from "@/lib/site";

export function buildSiteTitle(label: string) {
  const normalizedLabel = label.trim();
  return normalizedLabel ? `${SITE_NAME} - ${normalizedLabel}` : SITE_NAME;
}

export function buildShareTitle(label: string) {
  const normalizedLabel = label.trim();
  return normalizedLabel ? `【${SITE_NAME}】${normalizedLabel}` : `【${SITE_NAME}】`;
}

export function publicAlternates(path: string): Record<string, string> {
  const languages = Object.fromEntries(
    locales.map((locale) => [locale, new URL(homePath(path, locale), PUBLIC_SITE_URL).href])
  );
  return { ...languages, "x-default": languages[defaultLocale] };
}

export function buildHomeMetadata(locale: Locale): Metadata {
  const copy = dictionaries[locale].homePage;
  const languages = publicAlternates("/");
  const canonical = languages[locale];

  return {
    title: copy.seoTitle,
    description: copy.seoDescription,
    alternates: { canonical, languages },
    openGraph: {
      type: "website",
      url: canonical,
      siteName: SITE_NAME,
      locale,
      title: copy.seoTitle,
      description: copy.seoDescription,
      images: [{ url: "/og.png", width: 1200, height: 630, alt: copy.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: copy.seoTitle,
      description: copy.seoDescription,
      images: ["/og.png"],
    },
  };
}

export function buildNoIndexMetadata(title: string): Metadata {
  return {
    title,
    robots: {
      index: false,
      follow: false,
    },
  };
}
