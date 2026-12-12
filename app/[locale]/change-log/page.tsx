import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomeChangelog } from "@/features/home/components/HomeChangelog";
import { PublicArticle } from "@/features/home/components/PublicArticle";
import { dictionaries, isLocale, locales } from "@/lib/i18n";
import { buildSiteTitle, publicAlternates } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const languages = publicAlternates("/change-log");
  const canonical = languages[locale];
  const title = buildSiteTitle(dictionaries[locale].homePage.changelogNav);
  const description = "New features, improvements and fixes in each release of FlashMaple.";
  return {
    title,
    description,
    alternates: { canonical, languages },
    openGraph: { title, description, locale, url: canonical, images: ["/og.png"] },
    twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  };
}

export default async function ChangelogPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = dictionaries[locale].homePage;
  return (
    <PublicArticle locale={locale} title={copy.changelogNav}>
      <HomeChangelog earlierReleasesLabel={copy.changelogEarlierReleases} />
    </PublicArticle>
  );
}
