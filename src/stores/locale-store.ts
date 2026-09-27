import { create } from "zustand";
import { persist } from "zustand/middleware";

import { STORAGE_KEYS } from "@/lib/constants";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/i18n/config";

interface LocaleState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

/**
 * The UI language, persisted in localStorage (not sensitive, and URLs stay
 * the same in every language). Components read it through use-intl's
 * `useLocale()`; this store is only for providers and non-React code.
 */
export const useLocaleStore = create<LocaleState>()(
  persist(
    (set) => ({
      locale: DEFAULT_LOCALE,
      setLocale: (locale) => set({ locale }),
    }),
    {
      name: STORAGE_KEYS.LOCALE,
      partialize: (state) => ({ locale: state.locale }),
      // A hand-edited or outdated value falls back to the default.
      merge: (persisted, current) => {
        const locale = (persisted as Partial<LocaleState> | undefined)?.locale;
        return isLocale(locale) ? { ...current, locale } : current;
      },
    }
  )
);
