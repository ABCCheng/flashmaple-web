"use client";

import { Check, Languages, MapPin, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useId, useRef, useState, type ReactNode } from "react";

import { dictionaries, homePath, localeNames, locales } from "@/lib/i18n";
import { savePreferredLocale } from "@/lib/stores/locale";
import { regions, setStoredRegion } from "@/lib/stores/region";
import { useDismissibleMenu } from "@/lib/use-dismissible-menu";
import { cn } from "@/lib/class-names";
import { appZIndex } from "@/lib/z-index";
import { useHomeRegion } from "./HomeRegion";

const itemClass =
  "flex cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3.5 py-3 text-sm font-medium text-muted-foreground no-underline transition-colors hover:bg-primary/10 hover:text-foreground focus-visible:bg-primary/10 [&_svg]:size-4 [&_svg]:text-primary";

type PreferenceMenuProps = {
  icon: LucideIcon;
  label: string;
  value: string;
  children: ReactNode;
};

function PreferenceMenu({ icon: Icon, label, value, children }: PreferenceMenuProps) {
  const menuId = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  useDismissibleMenu(open, menuRef, setOpen);

  function close() {
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  }

  return (
    <div
      className="relative"
      ref={menuRef}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") close();
        if (!open || !["ArrowDown", "ArrowUp"].includes(event.key)) return;
        event.preventDefault();
        const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role^="menuitem"]'));
        const index = items.indexOf(event.target as HTMLElement);
        const next = event.key === "ArrowDown" ? index + 1 : (index <= 0 ? items.length : index) - 1;
        items[next % items.length]?.focus();
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-border bg-card/70 text-foreground transition hover:border-primary/40 hover:text-primary aria-expanded:border-primary/40 aria-expanded:text-primary"
        aria-label={`${label} · ${value}`}
        title={`${label} · ${value}`}
        aria-controls={menuId}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen(!open)}
      >
        <Icon className="size-4" aria-hidden="true" />
      </button>
      <div
        id={menuId}
        className={cn(
          "absolute right-0 top-[calc(100%+0.5rem)] max-h-[calc(100dvh-6rem)] w-48 gap-0.5 overflow-y-auto overscroll-contain rounded-2xl border border-border bg-popover p-1.5 text-popover-foreground shadow-[0_18px_46px_rgba(28,28,30,0.16)] backdrop-blur-xl max-[360px]:-right-8",
          open && "grid",
          appZIndex.menu,
        )}
        role="menu"
        aria-label={label}
        hidden={!open}
        onClick={close}
      >
        {children}
      </div>
    </div>
  );
}

export function HomePreferenceMenus() {
  const { locale, region, regionLabel } = useHomeRegion();
  const { setting } = dictionaries[locale];

  return (
    <>
      <PreferenceMenu icon={Languages} label={setting.language.title} value={localeNames[locale]}>
        {locales.map((code) => (
          <Link
            key={code}
            href={homePath("/", code)}
            hrefLang={code}
            prefetch={false}
            aria-current={code === locale ? "page" : undefined}
            role="menuitem"
            className={itemClass}
            onClick={() => savePreferredLocale(code)}
          >
            {localeNames[code]}
            {code === locale && <Check aria-hidden="true" />}
          </Link>
        ))}
      </PreferenceMenu>
      <PreferenceMenu icon={MapPin} label={setting.region.title} value={regionLabel}>
        {regions.map(({ code, label }) => (
          <button
            key={code}
            type="button"
            role="menuitemradio"
            aria-checked={code === region}
            className={itemClass}
            onClick={() => setStoredRegion(code)}
          >
            {label}
            {code === region && <Check aria-hidden="true" />}
          </button>
        ))}
      </PreferenceMenu>
    </>
  );
}
