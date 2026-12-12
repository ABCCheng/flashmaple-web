"use client";

import { ArrowUpRight, LoaderCircle, RefreshCw } from "lucide-react";
import { useSyncExternalStore } from "react";
import type { HomeHeadline } from "@/lib/api/news-server";
import { dictionaries } from "@/lib/i18n";
import { formatRelativeTime } from "@/lib/time";
import { useHomeRegion } from "./HomeRegion";

export function HomeHeadlines({ className }: { className: string }) {
  const { locale, feed, retry } = useHomeRegion();
  const dictionary = dictionaries[locale];
  return (
    <section className={className} aria-labelledby="headlines">
      <h2 id="headlines" className="sr-only">
        {dictionary.explore.tabs.local}
      </h2>
      <div aria-live="polite" aria-busy={!feed}>
        {feed?.headlines?.length ? (
          <HeadlineList headlines={feed.headlines} />
        ) : (
          <div className="flex min-h-36 flex-wrap items-center justify-center gap-3 border-y border-border text-sm text-muted-foreground">
            {!feed ? (
              <><LoaderCircle className="size-4 animate-spin" aria-hidden="true" />{dictionary.feed.refreshing}</>
            ) : (
              <>
                {feed.headlines ? dictionary.explore.empty.noContentTitle : dictionary.newsDetail.loadFailedTitle}
                <button type="button" className="inline-flex min-h-11 cursor-pointer items-center gap-1 font-semibold text-primary" onClick={retry}>
                  <RefreshCw className="size-4" aria-hidden="true" />{dictionary.explore.empty.retry}
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function subscribeToMinutes(refresh: () => void) {
  const timer = window.setInterval(refresh, 60_000);
  return () => window.clearInterval(timer);
}

function HeadlineTime({ date }: { date: NonNullable<HomeHeadline["date"]> }) {
  const { locale } = useHomeRegion();
  // Match the cached HTML during hydration, then update against the reader's clock.
  const label = useSyncExternalStore(
    subscribeToMinutes,
    () => formatRelativeTime(date.iso, dictionaries[locale]),
    () => date.label,
  );
  return <time className="text-muted-foreground" dateTime={date.iso}>{label}</time>;
}

function HeadlineList({ headlines }: { headlines: HomeHeadline[] }) {
  return (
    <div className="grid divide-y divide-border border-y border-border md:grid-flow-col md:auto-cols-fr md:divide-x md:divide-y-0 md:py-6">
      {headlines.map(({ href, date, source, title, description }) => (
        <article key={href} className="group relative min-w-0 py-5 wrap-anywhere md:px-6 md:py-0 md:first:pl-0 md:last:pr-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <span className="inline-flex items-center gap-1 font-bold text-primary">
              {source}<ArrowUpRight aria-hidden="true" className="size-3.5" />
            </span>
            {date && <HeadlineTime date={date} />}
          </div>
          <h3 className="mt-3 text-lg font-bold leading-snug tracking-tight">
            <a href={href} target="_blank" rel="noopener noreferrer" className="group-hover:text-primary after:absolute after:inset-0">
              {title}
            </a>
          </h3>
          {description && description !== title && (
            <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">{description}</p>
          )}
        </article>
      ))}
    </div>
  );
}
