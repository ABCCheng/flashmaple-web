import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { homePath, type Locale } from "@/lib/i18n";
import { SITE_NAME } from "@/lib/site";

export function PublicArticle({ locale, title, children }: { locale: Locale; title: string; children: ReactNode }) {
  return (
    <main lang={locale} className="mx-auto max-w-2xl px-5 py-8 sm:py-14">
      <Link href={homePath("/", locale)} className="inline-flex items-center gap-2 text-xl font-bold tracking-tight text-primary">
        <Image src="/logo.svg" alt="" width={32} height={32} className="rounded-lg bg-[#d3001c]" />
        {SITE_NAME}
      </Link>
      <article className="mt-8 border-t border-border pt-8">
        <h1 className="mb-6 text-3xl font-bold tracking-tight">{title}</h1>
        {children}
      </article>
    </main>
  );
}
