"use client";

import { useLocale, useTranslations } from "use-intl";

import { LOCALE_NAMES, LOCALES } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";
import { useLocaleStore } from "@/stores/locale-store";

const TONES = {
  light: {
    group: "border border-border bg-card",
    active: "bg-foreground text-background",
    idle: "text-muted-foreground hover:text-foreground",
  },
  // Inside the sidebar's account menu (itself sidebar-accent).
  menu: {
    group: "bg-white/5",
    active: "bg-white text-foreground",
    idle: "text-sidebar-foreground hover:text-white",
  },
} as const;

/** Segmented "ID | EN" switch; the choice is saved in localStorage. */
export function LanguageSwitcher({
  tone = "light",
  className,
}: {
  tone?: keyof typeof TONES;
  className?: string;
}) {
  const locale = useLocale();
  const t = useTranslations("language");
  const setLocale = useLocaleStore((s) => s.setLocale);
  const styles = TONES[tone];

  return (
    <div
      role="group"
      aria-label={t("label")}
      className={cn("flex rounded-full p-0.5", styles.group, className)}
    >
      {LOCALES.map((option) => (
        <button
          key={option}
          type="button"
          lang={option}
          aria-label={LOCALE_NAMES[option]}
          title={LOCALE_NAMES[option]}
          aria-pressed={locale === option}
          onClick={() => setLocale(option)}
          className={cn(
            "h-7 min-w-8 rounded-full px-2 text-[11px] font-semibold uppercase transition-colors",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            locale === option ? styles.active : styles.idle
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
