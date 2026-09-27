"use client";

import { useEffect, useSyncExternalStore } from "react";
import { IntlProvider } from "use-intl";

import { DEFAULT_LOCALE, getTimeZone, type Locale } from "@/lib/i18n/config";
import { MESSAGES } from "@/lib/i18n/translator";
import { useLocaleStore } from "@/stores/locale-store";

const subscribe = (onChange: () => void) => useLocaleStore.subscribe(onChange);
const getLocale = () => useLocaleStore.getState().locale;
// The server can't see localStorage, so it always renders the default.
const getServerLocale = (): Locale => DEFAULT_LOCALE;

/**
 * The saved UI language, hydration-safe: the first client render matches
 * the server's default, then switches to the stored choice.
 */
export function useSavedLocale() {
  return useSyncExternalStore(subscribe, getLocale, getServerLocale);
}

/** Provides translations for the saved language and keeps `<html lang>` in step. */
export function I18nProvider({ children }: { children: React.ReactNode }) {
  const locale = useSavedLocale();

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <IntlProvider
      locale={locale}
      messages={MESSAGES[locale]}
      timeZone={getTimeZone()}
    >
      {children}
    </IntlProvider>
  );
}
