import "server-only";

import { API_ORIGIN } from "@/lib/env";
import { DEFAULT_REGION, type RegionCode } from "@/lib/stores/region";
import { dictionaries, type Locale } from "@/lib/i18n";
import { formatRelativeTime } from "@/lib/time";
import type { NewsItemInfo } from "@/lib/api/news";
import type { ApiResponse, PageInfo } from "@/lib/api/types";

export type HomeHeadline = {
  title: string;
  description: string;
  source: string;
  href: string;
  date: { iso: string; label: string } | null;
};

export async function fetchHomeHeadlines(locale: Locale, region: RegionCode = DEFAULT_REGION) {
  try {
    const response = await fetch(new URL("/api/flash/news-item/list-category", API_ORIGIN), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-App-Name": "flashmaple",
        "X-Language": locale,
        "X-Region": region,
      },
      body: JSON.stringify({ region, topic: "local", pageNum: 1 }),
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(3500),
    });
    if (!response.ok) return null;

    const payload = (await response.json()) as ApiResponse<PageInfo<NewsItemInfo>>;
    if (payload.code !== 200 || !Array.isArray(payload.data?.list)) return null;

    const headlines: HomeHeadline[] = [];
    for (const item of payload.data.list) {
      const link = URL.parse(item?.link);
      if (!link || !["http:", "https:"].includes(link.protocol)) continue;
      const title = item.langTitle?.trim() || item.title?.trim();
      if (!title || !item.source?.trim() || headlines.some((story) => story.href === link.href)) continue;
      const iso = item.isoPubDate;
      headlines.push({
        title,
        description: item.langDescription?.trim() || item.description?.trim() || "",
        source: item.source,
        href: link.href,
        date: Number.isFinite(Date.parse(iso))
          ? { iso, label: formatRelativeTime(iso, dictionaries[locale]) }
          : null,
      });
      if (headlines.length === 3) break;
    }
    return headlines;
  } catch {
    return null;
  }
}

export async function fetchNewsDetailForSeo(id: number, locale: Locale) {
  if (!Number.isInteger(id) || id <= 0) return null;

  try {
    const response = await fetch(
      new URL(`/api/flash/news-item/detail-item?id=${encodeURIComponent(String(id))}`, API_ORIGIN),
      {
        headers: {
          "X-Language": locale,
          "X-Region": DEFAULT_REGION,
        },
        next: {
          revalidate: 300,
        },
      }
    );

    if (!response.ok) return null;

    const payload = (await response.json()) as ApiResponse<NewsItemInfo>;
    return payload.code === 200 && payload.data ? payload.data : null;
  } catch {
    return null;
  }
}
