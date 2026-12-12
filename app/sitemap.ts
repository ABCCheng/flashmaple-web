import type { MetadataRoute } from "next";

import { publicDocuments } from "@/features/about/public-documents";
import { locales } from "@/lib/i18n";
import { publicAlternates } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/change-log", ...publicDocuments.map((document) => `/${document}`)];
  return paths.flatMap((path) => {
    const languages = publicAlternates(path);
    return locales.map((locale) => ({ url: languages[locale], alternates: { languages } }));
  });
}
