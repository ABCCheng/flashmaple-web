"use client";

import { Newspaper } from "lucide-react";
import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import type { HomeHeadline } from "@/lib/api/news-server";
import { dictionaries, type Locale } from "@/lib/i18n";
import {
  DEFAULT_REGION, getStoredRegion, regions, subscribeRegion, type RegionCode,
} from "@/lib/stores/region";

type Feed = { region: RegionCode; headlines: HomeHeadline[] | null };
type HomeRegionValue = {
  locale: Locale;
  region: RegionCode;
  regionLabel: string;
  feed: Feed | null;
  retry: () => void;
};
const HomeRegionContext = createContext<HomeRegionValue | null>(null);

export function useHomeRegion() {
  const value = useContext(HomeRegionContext);
  if (!value) throw new Error("Missing HomeRegionProvider");
  return value;
}

export function HomeRegionProvider({ locale, initialHeadlines, children }: {
  locale: Locale;
  initialHeadlines: HomeHeadline[] | null;
  children: ReactNode;
}) {
  // Hydrate with the server's news before reading the saved city.
  const region = useSyncExternalStore(subscribeRegion, getStoredRegion, () => DEFAULT_REGION);
  const regionLabel = regions.find((item) => item.code === region)?.label ?? region;
  // A failed server request gets one client retry through the same flow as a city change.
  const [result, setResult] = useState<Feed | null>(
    initialHeadlines === null ? null : { region: DEFAULT_REGION, headlines: initialHeadlines },
  );
  const feed = result?.region === region ? result : null;

  useEffect(() => {
    if (feed) return;
    const controller = new AbortController();
    const query = new URLSearchParams({ locale, region });
    async function load() {
      try {
        const response = await fetch(`/api/home-headlines?${query}`, { signal: controller.signal });
        const headlines: HomeHeadline[] | null = response.ok ? await response.json() : null;
        if (!controller.signal.aborted) setResult({ region, headlines });
      } catch {
        if (!controller.signal.aborted) setResult({ region, headlines: null });
      }
    }
    void load();
    return () => controller.abort();
  }, [feed, locale, region]);

  return (
    <HomeRegionContext.Provider value={{ locale, region, regionLabel, feed, retry: () => setResult(null) }}>
      {children}
    </HomeRegionContext.Provider>
  );
}

export function HomeRegionName() {
  return useHomeRegion().regionLabel;
}

export function HomeTopStory() {
  const { locale, feed } = useHomeRegion();
  const dictionary = dictionaries[locale];
  const headline = feed?.headlines?.[0];
  return (
    <div className="absolute bottom-[12%] right-[5%] z-10 flex w-[68%] items-center gap-2.5 rounded-xl border border-border bg-card/90 p-3 text-card-foreground shadow-xl backdrop-blur-xl sm:bottom-[17%] sm:right-[7%] sm:w-3/5">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-sky-500/15 text-sky-500"><Newspaper className="size-4" /></span>
      <div className="grid min-w-0 gap-0.5">
        <small className="text-[0.58rem] text-muted-foreground">{dictionary.homePage.topStory}</small>
        <strong className="line-clamp-2 text-xs">{feed ? headline?.title || dictionary.explore.tabs.local : dictionary.feed.refreshing}</strong>
      </div>
    </div>
  );
}
